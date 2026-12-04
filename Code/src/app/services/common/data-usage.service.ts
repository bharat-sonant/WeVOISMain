import { Injectable, NgZone } from "@angular/core";

/**
 * Data usage tracking - background, fire-and-forget.
 *
 * Every database use on a page (get, live update, save, Storage file ...) is noted
 * with one quick call that does NOT do any work for the page: it only stores
 * "function, source, time taken, data" in a queue and returns.
 *
 * The background part of this service then, outside Angular's change detection:
 *   1. waits BATCH_DELAY_MS after the first new note (one timer, only when needed),
 *   2. waits until the browser is idle,
 *   3. measures the data sizes and adds everything up,
 *   4. sends the new amounts to the daily totals (server-side increments, no reads):
 *        DataUsage/Daily/{yyyy-mm-dd}/{page}/...
 *        DataUsage/CityWise/Daily/{yyyy-mm-dd}/{city}/{page}/...
 * When the tab is hidden or closed, whatever is still waiting is sent straight away.
 */

const USAGE_DB_URL = "https://wevois-data-default-rtdb.firebaseio.com";
const ENABLED = true;             // master on/off switch
const BATCH_DELAY_MS = 2500;      // save this long after the first new note
const IDLE_TIMEOUT_MS = 3000;     // if the browser never gets idle, save anyway after this
const KEEPALIVE_MAX_CHARS = 60000; // browsers cap keepalive request bodies at 64 KB

// rtdb = Realtime Database, storage = Firebase Storage files,
// firestore = Firestore, assets = JSON files served from this app's own assets
type Source = "rtdb" | "storage" | "firestore" | "assets";
type Kind = "read" | "write";
// what kind of database use a function is:
// get = one-time read, live = realtime listener that keeps sending updates,
// save = set / update / push / upload, delete = remove
type Op = "get" | "live" | "save" | "delete";

interface Note {
  session: UsageSession;
  fn: string;
  source: Source;
  type: Kind;
  op: Op;
  data: any;
  ms: number;
  isUpdate: boolean;
}

interface Bucket {
  page: string;
  city: string;
  nums: { [path: string]: number };
  strs: { [path: string]: string };
}

function safeKey(k: any): string {
  return String(k || "unknown").replace(/[.#$\[\]\/]/g, "_");
}

function sizeOf(data: any): number {
  if (data === null || data === undefined) return 0;
  try {
    return new TextEncoder().encode(typeof data === "string" ? data : JSON.stringify(data)).length;
  } catch (e) {
    return 0;
  }
}

function today(): string {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
}

/** One visit of one page. Created by DataUsageService.startPage(). */
export class UsageSession {
  private openedAt = Date.now();
  private firstDataMs: number | null = null;
  private fullyLoadedMs: number | null = null;
  private visitSent = false;
  private firstDataSent = false;
  private fullyLoadedSent = false;
  private ended = false;
  private onPageHide = () => {
    this.end();
    this.tracker.flushNow();
  };

  constructor(public page: string, public city: string, private tracker: DataUsageService, private enabled: boolean) {
    if (enabled) {
      this.tracker.runOutside(() => window.addEventListener("pagehide", this.onPageHide));
    }
  }

  /** Call right before a fetch/save; pass the result to track(). */
  begin(): number {
    return Date.now();
  }

  /**
   * Note one fetch or save: its data, and the time since begin(). Returns immediately.
   * op defaults to "save" for writes and "get" for reads.
   */
  track(fnName: string, source: Source, type: Kind, data: any, startedAt: number, op?: Op) {
    if (!this.enabled || this.ended) return;
    const now = Date.now();
    if (type === "read" && this.firstDataMs === null) this.firstDataMs = now - this.openedAt;
    this.tracker.note({
      session: this, fn: safeKey(fnName), source, type, op: op || (type === "write" ? "save" : "get"),
      data, ms: Math.max(0, now - startedAt), isUpdate: false,
    });
  }

  /** Note a later update from a live (realtime) listener. Returns immediately. */
  trackUpdate(fnName: string, source: Source, data: any) {
    if (!this.enabled || this.ended) return;
    this.tracker.note({ session: this, fn: safeKey(fnName), source, type: "read", op: "live", data, ms: 0, isUpdate: true });
  }

  /**
   * Start timing a read and get a callback for its results.
   * The first call notes the read with its load time; any later calls
   * (realtime listener updates) are noted as live updates.
   *   const rec = this.usage.recorder("getX", "rtdb");          // one-time read
   *   const rec = this.usage.recorder("getX", "rtdb", "live");  // listener kept open
   *   ...subscribe(data => { rec(data); ... });
   */
  recorder(fnName: string, source: Source, op: Op = "get"): (data: any) => void {
    const t = this.begin();
    const type: Kind = op === "save" || op === "delete" ? "write" : "read";
    let first = true;
    return (data: any) => {
      if (first) {
        first = false;
        this.track(fnName, source, type, data, t, op);
      } else {
        this.trackUpdate(fnName, source, data);
      }
    };
  }

  /** Wrapper for promise-based fetches / saves. */
  measure<T>(fnName: string, source: Source, type: Kind, promise: Promise<T>, op?: Op): Promise<T> {
    const t = this.begin();
    return promise.then(d => {
      this.track(fnName, source, type, d, t, op);
      return d;
    });
  }

  /** Call once, where the page's initial data is fully shown. */
  pageLoaded() {
    if (!this.enabled || this.fullyLoadedMs !== null) return;
    this.fullyLoadedMs = Date.now() - this.openedAt;
    this.tracker.touch(this);
  }

  /** Call in ngOnDestroy. Stops noting; anything still waiting is saved in the background. */
  end() {
    if (this.ended) return;
    this.ended = true;
    if (this.enabled) {
      window.removeEventListener("pagehide", this.onPageHide);
      this.tracker.touch(this);
    }
  }

  /** Values saved once per visit; returns only what has not been saved yet. */
  takeOnceValues(): { visits: number; firstDataMs: number | null; fullyLoadedMs: number | null } {
    const result = {
      visits: this.visitSent ? 0 : 1,
      firstDataMs: !this.firstDataSent && this.firstDataMs !== null ? this.firstDataMs : null,
      fullyLoadedMs: !this.fullyLoadedSent && this.fullyLoadedMs !== null ? this.fullyLoadedMs : null,
    };
    this.visitSent = true;
    if (result.firstDataMs !== null) this.firstDataSent = true;
    if (result.fullyLoadedMs !== null) this.fullyLoadedSent = true;
    return result;
  }
}

@Injectable({ providedIn: "root" })
export class DataUsageService {
  private queue: Note[] = [];
  private dirty = new Set<UsageSession>();
  private timer: any = null;
  private idleHandle: any = null;

  constructor(private zone: NgZone) {
    if (ENABLED) {
      this.runOutside(() =>
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden") this.flushNow();
        })
      );
    }
  }

  startPage(page: string): UsageSession {
    const city = safeKey(localStorage.getItem("cityName"));
    const session = new UsageSession(safeKey(page), city, this, ENABLED);
    if (ENABLED) this.touch(session); // counts the visit even if the page makes no calls
    return session;
  }

  /** Run code outside Angular change detection (tracker work never re-renders the page). */
  runOutside(fn: () => void) {
    this.zone.runOutsideAngular(fn);
  }

  /** Queue one note. Called from the page; only stores it. */
  note(n: Note) {
    this.queue.push(n);
    this.dirty.add(n.session);
    this.schedule();
  }

  /** A session has something new to save (visit / load time / end). */
  touch(session: UsageSession) {
    this.dirty.add(session);
    this.schedule();
  }

  /** Save everything waiting right now (tab hidden / closing). */
  flushNow() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.cancelIdle();
    this.process(null, true);
  }

  /* ───────── background part ───────── */

  private schedule() {
    if (this.timer || this.idleHandle) return; // a save is already planned
    this.runOutside(() => {
      this.timer = setTimeout(() => {
        this.timer = null;
        this.runWhenIdle();
      }, BATCH_DELAY_MS);
    });
  }

  private runWhenIdle() {
    this.runOutside(() => {
      const ric = (window as any).requestIdleCallback;
      if (ric) {
        this.idleHandle = { id: ric((deadline: any) => { this.idleHandle = null; this.process(deadline, false); }, { timeout: IDLE_TIMEOUT_MS }), idle: true };
      } else {
        this.idleHandle = { id: setTimeout(() => { this.idleHandle = null; this.process(null, false); }, 0), idle: false };
      }
    });
  }

  private cancelIdle() {
    if (!this.idleHandle) return;
    if (this.idleHandle.idle) (window as any).cancelIdleCallback(this.idleHandle.id);
    else clearTimeout(this.idleHandle.id);
    this.idleHandle = null;
  }

  /** Measure + add up queued notes (while the browser is idle), then send the new amounts. */
  private process(deadline: any, force: boolean) {
    const buckets: { [key: string]: Bucket } = {};
    let first = true;
    while (this.queue.length) {
      const outOfIdleTime = deadline && !deadline.didTimeout && deadline.timeRemaining() < 1;
      if (!force && !first && outOfIdleTime) break; // continue in the next idle period
      first = false;
      const n = this.queue.shift() as Note;
      this.addNote(this.bucketFor(buckets, n.session), n);
      n.data = null; // release the reference straight away
    }
    this.dirty.forEach(s => this.addOnceValues(this.bucketFor(buckets, s), s));
    this.dirty.clear();
    this.queue.forEach(n => this.dirty.add(n.session));

    Object.keys(buckets).forEach(key => this.send(buckets[key], force));

    if (this.queue.length) this.runWhenIdle();
  }

  private bucketFor(buckets: { [key: string]: Bucket }, s: UsageSession): Bucket {
    const key = s.page + "|" + s.city;
    return buckets[key] || (buckets[key] = { page: s.page, city: s.city, nums: {}, strs: {} });
  }

  private add(b: Bucket, path: string, n: number) {
    if (n) b.nums[path] = (b.nums[path] || 0) + n;
  }

  private addNote(b: Bucket, n: Note) {
    const bytes = sizeOf(n.data);
    const f = "functions/" + n.fn + "/";
    const s = "sources/" + n.source + "/" + n.type + "/";
    b.strs[f + "type"] = n.type;
    b.strs[f + "source"] = n.source;
    // a function that receives live updates is a live listener, whatever the first note said
    if (n.isUpdate || !b.strs[f + "op"] || b.strs[f + "op"] === "get") b.strs[f + "op"] = n.op;
    this.add(b, s + "calls", 1);
    this.add(b, s + "bytes", bytes);
    if (n.isUpdate) {
      this.add(b, f + "updates", 1);
      this.add(b, f + "updateBytes", bytes);
      return;
    }
    this.add(b, f + "calls", 1);
    this.add(b, f + "bytes", bytes);
    this.add(b, f + "msTotal", n.ms);
    this.add(b, s + "msTotal", n.ms);
    this.add(b, f + "speed/" + (n.ms < 500 ? "fast" : n.ms <= 2000 ? "medium" : "slow"), 1);
  }

  private addOnceValues(b: Bucket, s: UsageSession) {
    const once = s.takeOnceValues();
    this.add(b, "visits", once.visits);
    if (once.firstDataMs !== null) {
      this.add(b, "load/firstDataMsTotal", once.firstDataMs);
      this.add(b, "load/firstDataCount", 1);
    }
    if (once.fullyLoadedMs !== null) {
      this.add(b, "load/fullyLoadedMsTotal", once.fullyLoadedMs);
      this.add(b, "load/fullyLoadedCount", 1);
    }
  }

  private send(b: Bucket, closing: boolean) {
    const patch: any = {};
    Object.keys(b.nums).forEach(path => (patch[path] = { ".sv": { increment: b.nums[path] } }));
    Object.keys(b.strs).forEach(path => (patch[path] = b.strs[path]));
    if (!Object.keys(patch).length) return;
    const body = JSON.stringify(patch);
    const d = today();
    this.post("DataUsage/Daily/" + d + "/" + b.page, body, closing);
    this.post("DataUsage/CityWise/Daily/" + d + "/" + b.city + "/" + b.page, body, closing);
  }

  /**
   * POST with method override = PATCH (merge) and a plain-text body:
   * a "simple" request, so the browser sends it with no CORS pre-check,
   * and print=silent makes the database reply with no data.
   */
  private post(path: string, body: string, closing: boolean) {
    const url = USAGE_DB_URL + "/" + path + ".json?x-http-method-override=PATCH&print=silent";
    const keepalive = closing && body.length < KEEPALIVE_MAX_CHARS;
    this.runOutside(() => {
      try {
        fetch(url, { method: "POST", body: body, keepalive: keepalive } as any).catch(() => { });
      } catch (e) { }
    });
  }
}
