import { Injectable } from "@angular/core";

/*
  Approved markers count of a ward, shown on Ward Marking Summary:
    EntityMarkingData/MarkingSurveyData/WardSurveyData/WardWise/{ward}
      approvedMarkers       = all approved markers
      actualApprovedMarkers = without the markers of userId -4 (shown to external users, as actualMarked)
  Calculated by the summary page (first time for a ward, and on Update Counts) and kept up to date by the
  approval page on every approve / reject / delete.
*/
@Injectable({
  providedIn: "root",
})
export class ApprovedMarkerCountService {
  readonly wardWisePath = "EntityMarkingData/MarkingSurveyData/WardSurveyData/WardWise/";

  isActualMarker(userId: any) {
    return parseInt(userId) != -4;
  }

  /* wardData = { line: { markerNo: record } } -> { approved, actualApproved, lines: { line: { approved, actualApproved } } } */
  countWard(wardData: any) {
    let result = { approved: 0, actualApproved: 0, lines: {} };
    if (wardData == null || typeof wardData != "object") {
      return result;
    }
    Object.keys(wardData).forEach(lineNo => {
      let lineData = wardData[lineNo];
      if (lineData == null || typeof lineData != "object") {
        return;
      }
      let line = { approved: 0, actualApproved: 0 };
      Object.keys(lineData).forEach(markerNo => {
        let marker = lineData[markerNo];
        if (marker == null || typeof marker != "object" || marker["houseType"] == null || marker["isApprove"] != "1") {
          return;
        }
        line.approved++;
        if (this.isActualMarker(marker["userId"])) {
          line.actualApproved++;
        }
      });
      result.lines[lineNo] = line;
      result.approved += line.approved;
      result.actualApproved += line.actualApproved;
    });
    return result;
  }

  saveWardCount(db: any, wardNo: any, count: any) {
    return db.object(this.wardWisePath + wardNo).update({ approvedMarkers: count.approved, actualApprovedMarkers: count.actualApproved });
  }

  /* change = 1 on approve, -1 when an approved marker is rejected or deleted */
  changeWardCount(db: any, wardNo: any, userId: any, change: number) {
    let keys = this.isActualMarker(userId) ? ["approvedMarkers", "actualApprovedMarkers"] : ["approvedMarkers"];
    keys.forEach(key => {
      // Not calculated yet: left empty, the summary page then counts the whole ward
      db.object(this.wardWisePath + wardNo + "/" + key).query.ref.transaction((current: any) =>
        current == null ? null : Math.max(0, Number(current) + change)
      );
    });
  }
}
