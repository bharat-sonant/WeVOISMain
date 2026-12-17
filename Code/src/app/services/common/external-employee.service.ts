import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { FirebaseService } from "../../firebase.service";
import { CityConfigService } from "./city-config.service";

/*
  Working Branch: an employee registered in one city (home city) whose GeneralDetails.branch is another city
  is shown on that city's Employee / Attendance pages and hidden in the home city (when Working Branch is
  enabled for the home city).
  Kept in the common database (wevois-data), read and written over REST (no login); the mobile web writes it
  on every employee save:
    WorkingBranch/Settings/{cityKey} = { enabled, historyStart }                (kept by hand in the console)
    WorkingBranch/Mapping/{targetCity}/{homeCity}/{empId} = { empCode, name, status, movedTo? }
    WorkingBranch/Sync/{homeCity} = { lastSyncAt }
  DevTest's are kept in the DevTest database, so a test employee never shows on a real city.
  Such an employee's data is read from and saved to the home city's database. In page lists its empId is
  "ext-{homeCity}-{empId}" (empIds have no "-"), so it never clashes with the city's own ids.

  Old paths in the Jaipur Office database, still written by Jaipur Office's Sync until every portal page
  reads WorkingBranch:
    ExternalEmployeeMapping/{cityKey}/{empId} = { empCode, name, status, movedTo? }
    ExternalEmployeeMapping/lastSyncAt
*/
@Injectable({
  providedIn: "root",
})
export class ExternalEmployeeService {
  readonly commonDbUrl = "https://wevois-data-default-rtdb.firebaseio.com";
  readonly devTestCity = "devtest";
  readonly syncUserId = "4";
  readonly keyPrefix = "ext-";
  readonly oldSourceCity = "jaipur-office";
  readonly oldMappingPath = "ExternalEmployeeMapping";

  private dbList: any = {};
  private settingList: any = {};

  constructor(private fs: FirebaseService, private httpService: HttpClient, private cityConfig: CityConfigService) { }

  // ===== Databases =====

  /* A city's database, opened once */
  getCityDb(city: any) {
    if (!this.dbList[city]) {
      this.dbList[city] = this.fs.getDatabaseByCity(city);
    }
    return this.dbList[city];
  }

  private getCityDetail(city: any) {
    let list = this.cityConfig.getList();
    return list.find(item => item.city == city);
  }

  /* REST URL of WorkingBranch/{path}: the common database, or the DevTest database for DevTest */
  private workingBranchUrl(city: any, path: string) {
    let base = this.commonDbUrl;
    if (city == this.devTestCity) {
      let detail = this.getCityDetail(this.devTestCity);
      if (detail == undefined || !detail.databaseURL) {
        throw new Error("DevTest database not found");
      }
      base = detail.databaseURL;
    }
    return String(base).replace(/\/+$/, "") + "/WorkingBranch/" + path + ".json";
  }

  // ===== Page keys =====

  canSync() {
    return localStorage.getItem("userID") == this.syncUserId;
  }

  toKey(homeCity: any, empId: any) {
    return this.keyPrefix + homeCity + "-" + empId;
  }

  isExternalKey(key: any) {
    return String(key).startsWith(this.keyPrefix);
  }

  /* "ext-{homeCity}-{empId}" -> { homeCity, empId } */
  parseKey(key: any) {
    let rest = String(key).substring(this.keyPrefix.length);
    let index = rest.lastIndexOf("-");
    return { homeCity: rest.substring(0, index), empId: rest.substring(index + 1) };
  }

  toSourceEmpId(key: any) {
    return this.isExternalKey(key) ? this.parseKey(key).empId : String(key);
  }

  /* Database of an employee row: the home city's for an external row, else the page city's own (ownDb) */
  getEmployeeDb(key: any, ownDb: any) {
    return this.isExternalKey(key) ? this.getCityDb(this.parseKey(key).homeCity) : ownDb;
  }

  // ===== Branch =====

  /* Portal city key for a branch value (branch keeps the city's cityName, e.g. "Dausa"), "" when no city matches */
  getCityKeyByBranch(branch: any) {
    let name = String(branch || "").trim().toLowerCase();
    if (name == "") {
      return "";
    }
    let list = this.cityConfig.getList();
    let detail = list.find(item => String(item.cityName || "").trim().toLowerCase() == name);
    return detail != undefined ? detail.city : "";
  }

  /* True when an employee of the city works in another city */
  isWorkingElsewhere(branch: any, city: any) {
    let cityKey = this.getCityKeyByBranch(branch);
    return cityKey != "" && cityKey != city;
  }

  /* WorkingBranch/Settings/{city}, read once; null when there is none or it can not be read */
  getSetting(city: any) {
    if (!this.settingList[city]) {
      this.settingList[city] = this.getJson(this.workingBranchUrl(city, "Settings/" + city)).catch(() => {
        delete this.settingList[city];
        return null;
      });
    }
    return this.settingList[city];
  }

  /* Working Branch is on for the city's employees (DevTest with no setting: on, as in the mobile web) */
  async isEnabled(city: any) {
    let setting = await this.getSetting(city);
    if (setting == null || setting.enabled == undefined) {
      return city == this.devTestCity;
    }
    return setting.enabled === true || setting.enabled === "true" || setting.enabled === 1 || setting.enabled === "1";
  }

  // ===== Mapping =====

  /* Employees of other cities working in this city (moved ones are left out): [{ homeCity, empId, empCode, name, status }] */
  async getMappedEmployees(city: any) {
    let data = await this.getJson(this.workingBranchUrl(city, "Mapping/" + city)).catch(() => null);
    let list: any[] = [];
    if (data != null && typeof data == "object") {
      Object.keys(data).forEach(homeCity => {
        let employees = data[homeCity];
        if (homeCity == city || employees == null || typeof employees != "object") {
          return;
        }
        Object.keys(employees).forEach(empId => {
          let entry = employees[empId];
          if (entry && !entry["movedTo"]) {
            list.push({ homeCity: homeCity, empId: empId, empCode: entry["empCode"] || "", name: entry["name"] || "", status: entry["status"] || "" });
          }
        });
      });
    }
    return list;
  }

  /* Last Sync of this city's employees */
  getLastSyncAt(city: any) {
    return this.getJson(this.workingBranchUrl(city, "Sync/" + city + "/lastSyncAt")).catch(() => null);
  }

  /* Rebuilds the mapping of this city's employees (active and inactive) in every city they work in. Never deletes an entry. */
  async syncMapping(city: any, lastSyncAt: string) {
    if (!this.canSync()) {
      return { status: "fail", message: "You are not allowed to sync." };
    }
    if (!(await this.isEnabled(city))) {
      return { status: "fail", message: "Working Branch is not enabled for this city." };
    }
    let db = this.getCityDb(city);
    let lastEmpId = Number(await this.readOnce(db, "Employees/lastEmpId")) || 0;
    const promises = [];
    for (let i = 1; i <= lastEmpId; i++) {
      promises.push(this.readOnce(db, "Employees/" + i + "/GeneralDetails").then(detail => ({ empId: i.toString(), detail: detail })));
    }
    let employees = await Promise.all(promises);

    let mapping = this.buildMapping(employees, city);
    let updates = {};
    Object.keys(mapping.current).forEach(target => {
      Object.keys(mapping.current[target]).forEach(empId => {
        updates[target + "/" + city + "/" + empId] = mapping.current[target][empId];
      });
    });
    // An employee no longer working in a city stays in its old entry, marked inactive with the city it moved to
    let existing = (await this.getJson(this.workingBranchUrl(city, "Mapping"))) || {};
    Object.keys(existing).forEach(target => {
      let homes = existing[target];
      if (homes == null || typeof homes != "object" || homes[city] == null || typeof homes[city] != "object") {
        return;
      }
      Object.keys(homes[city]).forEach(empId => {
        if (mapping.current[target] != undefined && mapping.current[target][empId] != undefined) {
          return;
        }
        updates[target + "/" + city + "/" + empId] = { ...homes[city][empId], status: "2", movedTo: mapping.workingCity[empId] || "" };
      });
    });
    if (Object.keys(updates).length > 0) {
      await this.patchJson(this.workingBranchUrl(city, "Mapping"), updates);
    }
    await this.patchJson(this.workingBranchUrl(city, "Sync/" + city), { lastSyncAt: lastSyncAt });

    if (city == this.oldSourceCity) {
      await this.syncOldMapping(db, employees, lastSyncAt);
    }
    return { status: "success", message: mapping.count + " employees synced.", lastSyncAt: lastSyncAt };
  }

  /* { current: { [targetCity]: { [empId]: entry } }, workingCity: { [empId]: cityKey }, count } of a city's employees */
  private buildMapping(employees: any[], city: any) {
    let current = {};
    let workingCity = {};
    let count = 0;
    employees.forEach(item => {
      if (item.detail == null) {
        return;
      }
      let target = this.getCityKeyByBranch(item.detail["branch"]);
      workingCity[item.empId] = target != "" ? target : city;
      if (target == "" || target == city) {
        return;
      }
      if (current[target] == undefined) {
        current[target] = {};
      }
      current[target][item.empId] = {
        empCode: item.detail["empCode"] || "",
        name: item.detail["name"] || "",
        status: item.detail["status"] != null ? String(item.detail["status"]) : ""
      };
      count++;
    });
    return { current: current, workingCity: workingCity, count: count };
  }

  /* Old mapping in the Jaipur Office database (same rules), kept until every portal page reads WorkingBranch */
  private async syncOldMapping(db: any, employees: any[], lastSyncAt: string) {
    let mapping = this.buildMapping(employees, this.oldSourceCity);
    let updates = mapping.current;
    let existing = await this.readOnce(db, this.oldMappingPath) || {};
    Object.keys(existing).forEach(target => {
      if (existing[target] == null || typeof existing[target] != "object") {
        return;
      }
      Object.keys(existing[target]).forEach(empId => {
        if (updates[target] != undefined && updates[target][empId] != undefined) {
          return;
        }
        if (updates[target] == undefined) {
          updates[target] = {};
        }
        updates[target][empId] = { ...existing[target][empId], status: "2", movedTo: mapping.workingCity[empId] || "" };
      });
    });
    updates["lastSyncAt"] = lastSyncAt;
    await db.object(this.oldMappingPath).update(updates);
  }

  // ===== Attendance modification requests =====

  /* Pending attendance modification requests of the given employees ([{ homeCity, empId }]), read from each
     home city the same way that city's page reads them. Each request carries its homeCity. */
  async getModificationRequests(employees: any[], todayDate: string) {
    let empIdsByCity = {};
    employees.forEach(item => {
      if (empIdsByCity[item.homeCity] == undefined) {
        empIdsByCity[item.homeCity] = [];
      }
      empIdsByCity[item.homeCity].push(String(item.empId));
    });
    let lists: any[][] = await Promise.all(Object.keys(empIdsByCity).map(homeCity =>
      this.getCityModificationRequests(homeCity, empIdsByCity[homeCity], todayDate)
        .then(list => list.map(item => ({ ...item, homeCity: homeCity })))
        .catch(() => [])
    ));
    let result: any[] = [];
    lists.forEach(list => { result = result.concat(list); });
    return result;
  }

  private async getCityModificationRequests(city: any, empIds: string[], todayDate: string): Promise<any[]> {
    if (empIds.length == 0) {
      return [];
    }
    let db = this.getCityDb(city);
    let list: any[] = [];
    let fromJson = false;
    let cityDetail = this.getCityDetail(city);
    if (cityDetail != undefined) {
      let basePath = cityDetail.firebaseStoragePath + cityDetail.storageCity + "%2FAttendanceModificationRequestJSON%2F";
      let dateObj = await this.getJson(basePath + "lastUpdateDate.json?alt=media").catch(() => null);
      if (dateObj && new Date(dateObj["lastUpdatedAt"]).toDateString() == new Date(todayDate).toDateString()) {
        let response = await this.getJson(basePath + "modifcationRequest.json?alt=media").catch(() => null);
        if (Array.isArray(response)) {
          list = response;
          fromJson = true;
        }
      }
    }
    if (!fromJson) {
      let data = await this.readOnce(db, "ModificationRequests");
      if (data != null) {
        Object.keys(data).forEach(id => {
          if (data[id] && String(data[id]["isApproved"]) === "false") {
            list.push({ modificationId: id, ...data[id] });
          }
        });
      }
    }
    list = list.filter(item => empIds.includes(String(item.empId)));
    if (fromJson) {
      // The file can be old, so check each request is still not approved
      let checked = await Promise.all(list.map(item => this.readOnce(db, "ModificationRequests/" + item.modificationId + "/isApproved")));
      list = list.filter((item, index) => String(checked[index]) === "false");
    }
    return list;
  }

  // ===== Helpers =====

  readOnce(db: any, path: string) {
    return new Promise<any>((resolve) => {
      let instance = db.object(path).valueChanges().subscribe(data => {
        instance.unsubscribe();
        resolve(data);
      }, () => {
        resolve(null);
      });
    });
  }

  /* Rejects when the request fails */
  private getJson(url: string) {
    return new Promise<any>((resolve, reject) => {
      let instance = this.httpService.get(url).subscribe(response => {
        instance.unsubscribe();
        resolve(response);
      }, error => {
        reject(error);
      });
    });
  }

  private patchJson(url: string, body: any) {
    return new Promise<any>((resolve, reject) => {
      let instance = this.httpService.patch(url, body).subscribe(response => {
        instance.unsubscribe();
        resolve(response);
      }, error => {
        reject(error);
      });
    });
  }
}
