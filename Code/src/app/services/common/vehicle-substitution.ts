/**
 * Hisar breakdown-vehicle substitutions (VTS DB: HisarSwmMaster).
 * When a vehicle (secondary) covered for a breakdown vehicle (primary), pages
 * show the primary's number, as the SWM portal does. Display only.
 * Same rules as WeVOISMain-React: DailyWorkReportHisar/vehicleSubstitutionDisplay.js
 */

const DAY_SECONDS = 24 * 60 * 60;

function normalize(value: any): string {
  return String(value || "").replace(/[\s-]/g, "").toUpperCase();
}

/** "16:05" or "16:05:30" -> seconds of the day, or null. */
export function toSeconds(time: any): number {
  const m = String(time || "").trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] || 0) : null;
}

/** Substitutions that applied on the date, with their time range in seconds. */
export function getSubstitutionsForDate(subs: any, vehicles: any, date: string): any[] {
  const list: any[] = [];
  Object.keys(subs || {}).forEach((id) => {
    const s = subs[id] || {};
    const primary = (vehicles || {})[s.primaryKey] || {};
    const secondary = (vehicles || {})[s.secondaryKey] || {};
    if (!primary.vehicleRegNumber || !secondary.vehicleRegNumber) { return; }

    const range = s.dateRange || {};
    const firstDay = range.from || String(s.createdAt || "").slice(0, 10);
    if (date < firstDay || (range.to && date > range.to)) { return; }

    const time = s.window || {};
    const from = toSeconds(time.from) || 0;
    let to = toSeconds(time.to);
    if (to === null) { to = DAY_SECONDS; }

    const ended = String(s.endedAt || "").split(" ");
    if (ended[0] && date > ended[0]) { return; }
    if (ended[0] === date) {
      const endedTime = toSeconds(ended[1]);
      if (endedTime !== null) { to = Math.min(to, endedTime); }
    }
    if (to > from) {
      list.push({ secondary: normalize(secondary.vehicleRegNumber), secondaryReg: secondary.vehicleRegNumber, primaryReg: primary.vehicleRegNumber, from: from, to: to });
    }
  });
  return list;
}

/**
 * Number to show for one duty: the breakdown vehicle's when at least half of
 * the duty falls inside a substitution, otherwise the vehicle itself.
 * nowSeconds: current time if the date is today, else null.
 */
export function getDutyVehicle(vehicle: string, inTime: any, outTime: any, daySubs: any[], nowSeconds: number): string {
  const start = toSeconds(inTime);
  if (start === null) { return vehicle; }
  let end = toSeconds(outTime);
  if (end === null) { end = nowSeconds === null ? start : nowSeconds; }
  end = Math.max(start, end);

  const match = daySubs.find((s) => {
    if (s.secondary !== normalize(vehicle)) { return false; }
    if (end === start) { return start >= s.from && start < s.to; }
    return (Math.min(end, s.to) - Math.max(start, s.from)) * 2 >= end - start;
  });
  return match ? match.primaryReg : vehicle;
}

/** True when two vehicle numbers are the same, ignoring spaces, dashes and case. */
export function sameVehicle(a: any, b: any): boolean {
  return normalize(a) === normalize(b);
}

/**
 * Times (seconds of the day) when a breakdown vehicle's own duties fell inside
 * its substitution window, with the vehicle that covered: [{ from, to, by }].
 * dutyVehicles, inTimes and outTimes are the ward's comma lists, in duty order.
 */
export function getCoveredTimes(vehicle: string, dutyVehicles: string[], inTimes: string[], outTimes: string[], daySubs: any[]): any[] {
  const subs = (daySubs || []).filter((s) => sameVehicle(s.primaryReg, vehicle));
  const times: any[] = [];
  if (subs.length == 0) { return times; }
  (dutyVehicles || []).forEach((dutyVehicle, i) => {
    if (!sameVehicle(dutyVehicle, vehicle)) { return; }
    const start = toSeconds(inTimes[i]);
    if (start === null) { return; }
    const end = toSeconds(outTimes[i]);
    // duty off is saved without seconds, so its whole minute counts; no duty off = still running
    const dutyEnd = end === null ? DAY_SECONDS : end + 60;
    subs.forEach((s) => {
      const from = Math.max(start, s.from);
      const to = Math.min(dutyEnd, s.to);
      if (to > from) { times.push({ from: from, to: to, by: s.secondaryReg }); }
    });
  });
  return times;
}
