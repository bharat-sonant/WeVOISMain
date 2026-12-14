/// <reference types="@types/googlemaps" />
import { Component, OnInit, ViewChild } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { CommonService } from "../services/common/common.service";
import { MapService } from "../services/map/map.service";
import * as $ from "jquery";
import { ToastrService } from "ngx-toastr";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { UserService } from "../services/common/user.service";
import { FirebaseService } from "../firebase.service";
import { BackEndServiceUsesHistoryService } from '../services/common/back-end-service-uses-history.service';

@Component({
  selector: "app-realtime-monitoring",
  templateUrl: "./realtime-monitoring.component.html",
  styleUrls: ["./realtime-monitoring.component.scss"],
})
export class RealtimeMonitoringComponent implements OnInit {
  constructor(public fs: FirebaseService, private besuh: BackEndServiceUsesHistoryService, public httpService: HttpClient, private mapService: MapService, private commonService: CommonService, private toastr: ToastrService, public usrService: UserService, private actRoute: ActivatedRoute, private modalService: NgbModal) { }

  db: any;
  public selectedZone: any;
  zoneList: any[] = [];
  toDayDate: any;
  currentMonthName: any;
  currentYear: any;
  assignedWards: any[];
  allZones: any[];
  stoppedWorkingWards: any[];
  activeWards: any[];
  completedWards: any[];
  workNotStartedWards: any[];
  donePercentage: any;
  routePathStore: any[];
  applicationDataList: any[];
  todayHaltList: any[];
  zoneDataList: any[] = [];
  unAssignedVehicle: any[] = [];
  firstData = false;
  previousWardDetailsSnapshot: any = null;
  pendingDutyOffZones: any = {};
  wardLineStatusData: any[] = [];
  vehicleStstusList: any[];
  wardForWeightageList: any[] = [];

  // Halt Time
  require: any;
  selectedDate: any;
  haltInfo: any[];
  minHalt: number;
  public bounds: any;
  currentMonth: any;
  selectedDriver: any;
  haltInfoData: any;

  public mapHalt: google.maps.Map;
  haltMarkerList: any[] = [];

  application: any;
  vehicle: any;
  isActual: any;

  $Key: any;
  userId: any;
  category: any;
  remark: any;
  remarkList: any[] = [];
  fixdGeoLocations: any[] = [];
  wardLineStatus: any;
  wardLineStorage: any[] = [];
  employeeDetail: any[] = [];
  garageDutyList: any[] = [];
  userAccessList: any;
  permission: any = {
    routeTracking: false,
    wardWorkTracking: false,
    wardMonitoringReport: false
  };
  @ViewChild("gmap", null) gmap: any;
  public map: google.maps.Map;

  marker = new google.maps.Marker();
  previousLat: any;
  previousLng: any;
  allLines: any[];
  vehicleLocationFirstTime: any;
  polylines = [];
  previousScannedCard: any[];
  todayScannedCard: any[];
  allCards: any[];
  vehicleLocationInstance: any;
  vehicleStatusInstance: any;
  completedLinesInstance: any;
  zoneKML: any;
  zoneKMLHalt: any;
  allMarkers: any[] = [];
  cityName: any;
  selectedZoneName: any;
  hiddenWardList: any[] = [];

  workerDetails: WorkderDetails = {
    speed: "0",
    totalKM: "0",
    totalTime: "0 hr 0 min",
    wardTime: "0 hr 0 min",
    vehicleNo: "",
    vehicleRegNo:"",
    driverName: "",
    driverMobile: "",
    helperName: "",
    helperMobile: "",
    wardNo: "",
    wardName: "",
    startTime: "---",
    endTime: "---",
    haltTime: "0:00",
    currentHaltTime: "0:00",
    wardKM: "0",
    driverImageUrl: "../../assets/img/internal-user.png",
    helperImageUrl: "../../assets/img/internal-user.png",
    totalWard: "0",
    completedWard: "0",
    activeWard: "0",
    inActiveWard: "0",
    stopWard: "0",
    totalLines: "0",
    completedLines: "0",
    skippedLines: "0",
    applicationStatus: "---",
    lastUpdateTime: "",
    wardReachTime: "---",
    currentLine: "0",
    vehicleCurrentLocation: "---",
    tripCount: "0",
    totalUnAssignedVehicle: "0",
    peopleAtWork: "0",
    garageWorkDutyCount: "0",
    garageWorkActiveDutyCount: "0",
    wardEndTime: "---",
    avgSpeed: "0",
    wardKMInMeter: "0",
    wardTimeInMinutes: "0",
    totalCards: "0",
    scanedCard: "0",
    scanCardPercentage: "0",
    commercialCards: "0",
    residencialCards: "0"
  };

  // Time Graph

  distance: any[];
  time: any[];

  tempdistance: any[];
  temptime: any[];

  graphData: any[];
  todayDate: any;
  activeZone: any;
  maxDistance: any[];
  days: number;

  graphHeaderData: graphHeaders = {
    date: "",
    workprogress: "0",
  };

  public lineBigDashboardChartType: any;
  public gradientStroke: any;
  public chartColor: any;
  public canvas: any;
  public ctx: any;
  public gradientFill: any;
  public lineBigDashboardChartData: Array<any>;
  public lineBigDashboardChartOptions: any;
  public lineBigDashboardChartLabels: any;
  public lineBigDashboardChartColors: Array<any>;
  public graphMaxValue: number;
  public stepSize: number;

  endInterval: any;
  wardLines: any;
  lastLineDone: any;
  lineStatus: any;
  wardWorkTime: any[];
  totalMinutesInWard: any;
  wardInInfo: any;
  dutyStatusList: any[];
  dutyOnImageList: any[];
  dutyOffImageList: any[];
  instancesList: any[];
  currentInstanceList: any[];
  userType: any;
  showWardEndTime: any;
  public hideSpeedGraph: any;
  public hideZoneTimeAndDistanceWidget: any;
  public showAvgSpeedWidget: any;
  public showAvgSpeedOfLine: any;
  public showScanCardWidget: any;
  avgLineSpeedList: any[] = [];
  cardWardList: any[] = [];


  divRemark = "#divRemark";
  dutyDetail = "#dutyDetail";
  vehicleStatusH3 = "#vehicleStatusH3";
  vehicleStatusH31 = "#vehicleStatusH31";
  drpRemark = "#drpRemark";
  key = "#key";
  txtRemark = "#txtRemark";
  totalHaltH3 = "#totalHaltH3";
  currentHaltH3 = "#currentHaltH3";
  appStatusH3 = "#appStatusH3";
  appStatusH31 = "#appStatusH31";
  txtVehicle = "#txtVehicle";
  serviceName = "realtime-monitoring";
  divTopSummary = "#divTopSummary";
  divTopSummaryEndTime = "#divTopSummaryEndTime";

  ngOnInit() {
    this.hideSpeedGraph = false;
    this.hideZoneTimeAndDistanceWidget = false;
    this.showAvgSpeedWidget = false;
    this.showAvgSpeedOfLine = false;
    this.showScanCardWidget = false;
    this.instancesList = [];
    this.cityName = localStorage.getItem("cityName");
    this.db = this.fs.getDatabaseByCity(this.cityName);
    this.userType = localStorage.getItem("userType");
    this.userAccessList = localStorage.getItem('userAccessList');
    this.commonService.chkUserPageAccess(window.location.href, this.cityName);
    this.getRealTimeSettings();
    this.getAllowedHalt();
    this.getWardEndTimeStatus();
    let element = <HTMLAnchorElement>(document.getElementById("wardProgressLink"));
    element.href = this.cityName + "/ward-monitoring-report";
    this.bounds = new google.maps.LatLngBounds();
    this.toDayDate = this.commonService.setTodayDate();
    // this.toDayDate = "2025-12-04";
    let lineStatusDate = localStorage.getItem("lineStatusDate");
    if (lineStatusDate != null) {
      if (this.toDayDate != lineStatusDate) {
        localStorage.setItem("lineStatusDate", this.toDayDate);
        localStorage.setItem("wardLineStorage", null);
        localStorage.setItem("employeeDetail", null);
      }
    } else {
      localStorage.setItem("lineStatusDate", this.toDayDate);
      localStorage.setItem("wardLineStorage", null);
      localStorage.setItem("employeeDetail", null);
    }
    if (this.cityName == "jodhpur") {
      this.hiddenWardList = [{ zone: "31-R1" }, { zone: "31-R2" }, { zone: "34-R1" }, { zone: "34-R2" }, { zone: "36-R1" }, { zone: "36-R2" }, { zone: "37-R1" }, { zone: "37-R2" }, { zone: "33-R1" }, { zone: "33-R2" }, { zone: "39" }, { zone: "31" }, { zone: "32" }, { zone: "33" }, { zone: "34" }];
    }
    if (this.cityName == "ajmer") {
      this.hiddenWardList = [{ zone: "21" }, { zone: "27" }];
    }
    if (this.cityName == "bundi") {
      this.hiddenWardList = [{ zone: "3-4-5" }, { zone: "40-41-42" }, { zone: "44-45-46-47" }, { zone: "39-43" }, { zone: "26-27" }];
    }
    if (this.cityName == "sambhar-lake") {
      this.hiddenWardList = [{ zone: "1-2-11-12-13-19" }, { zone: "3-4-5-6-7-8" }, { zone: "9-10-15" }, { zone: "14-16-17-18" }, { zone: "20-21-22-23-24-25" }];
    }
    if (this.cityName == "sikar") {
      this.hiddenWardList = [{ zone: "1" }, { zone: "2" }, { zone: "30-31" }, { zone: "42" }, { zone: "43" }, { zone: "46" }, { zone: "51" }, { zone: "52" }, { zone: "N-2" }, { zone: "N-25" }, { zone: "New-1" }, { zone: "New-53" },
        { zone: "3" }, { zone: "7-8" }, { zone: "10-11" }, { zone: "12-13" }, { zone: "16" }, { zone: "17" }, { zone: "18_19" }, { zone: "20" }, { zone: "21" }, { zone: "25" },
        { zone: "29" }, { zone: "32" }, { zone: "33" }, { zone: "34-35" }, { zone: "36-37" }, { zone: "38" }, { zone: "39" }, { zone: "40" }, { zone: "41" }, { zone: "45" },
        { zone: "50" }, { zone: "59" }, { zone: "60" }, { zone: "61" }, { zone: "62" }, { zone: "63" }, { zone: "64" }, { zone: "65" }, { zone: "N-13" }, { zone: "New-54" }];
    }
    this.zoneList = [];
    this.firstData = false;

    this.userId = localStorage.getItem("userID");
    this.isActual = localStorage.getItem("isActual");
    this.commonService.savePageLoadHistory("Monitoring", "RealTime", localStorage.getItem("userID"));
    this.currentMonthName = this.commonService.getCurrentMonthName(Number(this.toDayDate.toString().split("-")[1]) - 1);
    this.currentYear = new Date().getFullYear();
    let zones = this.mapService.getZones(this.toDayDate);
    let showRickshawWard = this.cityName == "bharatpur";
    this.allZones = zones.reduce((acc, val) => {
      if (!val.zoneNo.includes("Service") && !val.zoneNo.includes("Support") && !val.zoneNo.includes("Beed") && !val.zoneNo.includes("Maint") && !val.zoneNo.includes("WetWaste") && !val.zoneNo.includes("Wet") && !val.zoneNo.includes("Qrt") && !val.zoneNo.includes("QRT") && (showRickshawWard || !val.zoneNo.includes("Rickshaw"))) {
        acc.push(val);
      }
      return acc;
    }, []);
    console.log("[RT-WARD-DEBUG] 1) city:", this.cityName, "| date:", this.toDayDate, "| latest-zones se aaye:", zones == null ? 0 : zones.length, "| naam-filter ke baad:", this.allZones.length);
    console.log("[RT-WARD-DEBUG] 1a) latest-zones:", zones == null ? null : zones.map((item: any) => item.zoneNo));
    console.log("[RT-WARD-DEBUG] 1b) filter me hate zones:", zones == null ? null : zones.filter((item: any) => this.allZones.find(zone => zone.zoneNo == item.zoneNo) == undefined).map((item: any) => item.zoneNo));
    console.log("[RT-WARD-DEBUG] 1c) hiddenWardList:", this.hiddenWardList.map(item => item.zone), "| loop index 1 se chalta hai isliye pehla zone (", zones == null || zones.length == 0 ? null : zones[0]["zoneNo"], ") hamesha chhut jata hai");
    if (localStorage.getItem("userType") == "External User") {
      $(this.divRemark).hide();
    }


    this.setMap();
    this.getpeopleAtWork();
    this.getGarageWorkDutyOn();
    if (this.cityName != "wevois-others") {
      this.setWorkNotStarted();
    }
    this.getWardForLineWeitage();
    this.managePermission(this.userAccessList);

  }

  getRealTimeSettings() {
    let dbPath = "Settings/RealTime";
    let instance = this.db.object(dbPath).valueChanges().subscribe(data => {
      instance.unsubscribe();
      if (data != null) {
        if (data["hideSpeedGraph"] != null) {
          if (data["hideSpeedGraph"] == "yes") {
            this.hideSpeedGraph = true;
          }
        }
        if (data["hideZoneTimeAndDistanceWidget"] != null) {
          if (data["hideZoneTimeAndDistanceWidget"] == "yes") {
            this.hideZoneTimeAndDistanceWidget = true;
          }
        }
        if (data["showAvgSpeedWidget"] != null) {
          if (data["showAvgSpeedWidget"] == "yes") {
            this.showAvgSpeedWidget = true;
          }
        }
        if (data["showAvgSpeedOfLine"] != null) {
          if (data["showAvgSpeedOfLine"] == "yes") {
            this.showAvgSpeedOfLine = true;
          }
        }
        if (data["showScanCardWidget"] != null) {
          if (data["showScanCardWidget"] == "yes") {
            this.showScanCardWidget = true;
            this.getCardWardMapping();
          }
        }
      }
      if (this.cityName == "tonk-raj") {
        this.showAvgSpeedWidget = true;
        this.showAvgSpeedOfLine = true;
        this.showScanCardWidget = true;
      }
    });
  }

  getCardWardMapping() {
    let dbPath = "CardWardMapping";
    let cardWardInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      cardWardInstance.unsubscribe();
      if (data != null) {
        let keyArray = Object.keys(data);
        for (let i = 0; i < keyArray.length; i++) {
          let cardNumber = keyArray[i];
          this.cardWardList.push({ cardNumber: cardNumber, line: data[cardNumber]["line"], ward: data[cardNumber]["line"], cardType: "" });
        }
      }
    });
  }
  
   openAllWardMapPage(wardName: any) {
    // https://main-wevois.firebaseapp.com/
    let userTypeId = "2";
    if (this.userType == "External User") {
      userTypeId = "1";
    }
    const baseUrl = `https://main-wevois.firebaseapp.com/${this.cityName}/${this.userId}/${userTypeId}/all-wards-tracking`;

    const url = `${baseUrl}?route=${encodeURIComponent(wardName)}`;

    window.open(url, '_blank'); // opens React page in new tab
  }

  getWardDisatnceTimeByLine(zoneNo: any) {
    let avgSpeed = 0;
    let distanceCovered = 0;
    let dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/LineStatus";
    let lineStatusInstance = this.db.object(dbPath).valueChanges().subscribe(
      lineStatusData => {
        lineStatusInstance.unsubscribe();
        if (lineStatusData != null) {
          this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardInTimeByLine", lineStatusData);
        }
        lineStatusData = this.getActualLineStatus(lineStatusData);
        if (lineStatusData != null) {
          let keyArray = Object.keys(lineStatusData);
          let wardInTime = 0;
          for (let i = 0; i < keyArray.length; i++) {
            let lineNo = keyArray[i];
            if (lineStatusData[lineNo]["line-distance"] != null) {
              distanceCovered += Number(lineStatusData[lineNo]["line-distance"]);
            }
            if (lineStatusData[lineNo]["start-time"] != null && lineStatusData[lineNo]["end-time"] != null) {
              let dat1 = new Date(this.toDayDate + " " + lineStatusData[lineNo]["start-time"]);
              let dat2 = new Date(this.toDayDate + " " + lineStatusData[lineNo]["end-time"]);
              let totalMinutes = this.commonService.timeDifferenceMin(dat2, dat1);
              if (totalMinutes > -1) {
                wardInTime += totalMinutes;
              }
            }
          }
          avgSpeed = ((distanceCovered) / 1000) / (wardInTime / 60);
          let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
          if (zoneDetails != undefined) {
            zoneDetails.distanceCovered = distanceCovered;
            if (wardInTime > 0) {
              zoneDetails.wardKM = (distanceCovered / 1000).toFixed(2);
              zoneDetails.wardTime = this.commonService.getHrsFull(wardInTime);
              zoneDetails.avgSpeed = avgSpeed.toFixed(2);
              this.workerDetails.avgSpeed = avgSpeed.toFixed(2);
              this.workerDetails.wardKM = (distanceCovered / 1000).toFixed(2);
              this.workerDetails.wardTime = this.commonService.getHrsFull(wardInTime);
            }
          }
        }
      });
  }
  /*
    getVehicleAvgSpeed() {
      let wardCoveredDistance = this.workerDetails.wardKMInMeter;
      let wardTime = this.workerDetails.wardTimeInMinutes;
      if (wardCoveredDistance != "0" && wardTime != "0") {
        let avgSpeed = (parseFloat(wardCoveredDistance) / 1000) / (parseFloat(wardTime) / 60);
        this.workerDetails.avgSpeed = avgSpeed.toFixed(2);
      }
    }
    */

  // Ward Work Percentage page (manual % update) adds LineStatus entries without start-time and turns skipped lines into
  // LineCompleted (their skip reason stays). Internal users see only what the app recorded; external users see the data as it is.
  getActualLineStatus(lineStatusData: any) {
    if (lineStatusData == null || this.userType == "External User") {
      return lineStatusData;
    }
    let actualData = {};
    let keyArray = Object.keys(lineStatusData);
    for (let i = 0; i < keyArray.length; i++) {
      let lineNo = keyArray[i];
      let lineDetail = lineStatusData[lineNo];
      if (lineDetail == null || lineDetail["start-time"] == null) {
        continue;
      }
      if (lineDetail["Status"] == "LineCompleted" && lineDetail["reason"] != null && lineDetail["reason"] != "-NA-") {
        actualData[lineNo] = { ...lineDetail, Status: "Skipped" };
      }
      else {
        actualData[lineNo] = lineDetail;
      }
    }
    return Object.keys(actualData).length > 0 ? actualData : null;
  }

  // On a day whose % was updated manually, Summary completed/skipped lines include the manual lines,
  // so internal users get the count the app recorded in LineStatus
  setActualLineCount(zoneNo: any) {
    let dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/LineStatus";
    let lineStatusInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      lineStatusInstance.unsubscribe();
      let lineStatusData = this.getActualLineStatus(data);
      let completedLines = 0;
      let skippedLines = 0;
      if (lineStatusData != null) {
        let keyArray = Object.keys(lineStatusData);
        for (let i = 0; i < keyArray.length; i++) {
          if (lineStatusData[keyArray[i]]["Status"] == "LineCompleted") {
            completedLines++;
          }
          else {
            skippedLines++;
          }
        }
      }
      let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
      if (zoneDetails != undefined) {
        zoneDetails.completedLines = completedLines;
        zoneDetails.skippedLines = skippedLines;
      }
      if (zoneNo == this.selectedZone) {
        this.workerDetails.completedLines = completedLines.toString();
        this.workerDetails.skippedLines = skippedLines.toString();
      }
    });
  }

  getWardEndTimeStatus() {
    this.showWardEndTime = false;
    let dbPath = "Settings/RealTime/wardEndTime";
    let wardEndTimeStatus = this.db.object(dbPath).valueChanges().subscribe(data => {
      wardEndTimeStatus.unsubscribe();
      if (data != null) {
        if (data == "yes") {
          this.showWardEndTime = true;
          $(this.divTopSummaryEndTime).show();
          $(this.divTopSummary).hide();
        }
      }
    });
  }

  managePermission(list: any) {

    let updatedPermissions = {
      routeTracking: false,
      wardWorkTracking: false,
      wardMonitoringReport: false
    };
    let data = JSON.parse(list);
    let filterList = data.filter(item => item.city === this.cityName && Number(item.userId) === Number(this.userId)).sort((a, b) => a.name.localeCompare(b.name));
    if (filterList.length > 0) {
      filterList.forEach(item => {
        switch (item.pageId) {
          case '2X':
            updatedPermissions.routeTracking = true;
            break;
          case '2Y':
            updatedPermissions.wardWorkTracking = true;
            break;
          case '10A1':
            updatedPermissions.wardMonitoringReport = true;
            break;
        }
      });
    }

    this.permission = {
      ...this.permission,
      ...updatedPermissions
    };
  }


  getAllowedHalt() {
    const path = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FSettings%2FHaltSetting.json?alt=media";
    let haltJsonInstance = this.httpService.get(path).subscribe(haltJsonData => {
      haltJsonInstance.unsubscribe();
      if (haltJsonData != null) {
        if (haltJsonData["allowedHalt"] != null) {
          this.minHalt = Number(haltJsonData["allowedHalt"]);
        }
        else {
          this.minHalt = 5;
        }
      }
      else {
        this.minHalt = 5;
      }
    });

  }

  getWardForLineWeitage() {
    this.commonService.getWardForLineWeitage().then((wardForWeightageList: any) => {
      this.wardForWeightageList = wardForWeightageList;
      this.getWardsStatusWise();
    });
  }

  clearAllOnMap() {

    if (this.allMarkers.length > 0) {
      for (let i = 0; i < this.allMarkers.length; i++) {
        this.allMarkers[i]["marker"].setMap(null);
      }
    }
    this.allMarkers = [];
    if (this.polylines.length > 0) {
      for (let i = 0; i < this.polylines.length; i++) {
        this.polylines[i].setMap(null);
      }
    }
    this.polylines = [];
  }

  showGraph() {
    this.getWardLineStatus();
    this.getEmployeeData();
    this.workerDetails.totalCards = "0";
    this.workerDetails.scanCardPercentage = "0%";
    this.workerDetails.scanedCard = "0";
    this.workerDetails.commercialCards = "0";
    this.workerDetails.residencialCards = "0";
    this.workerDetails.wardKM = "0";
    this.workerDetails.wardTime = "0 hr 0 min";
    this.workerDetails.avgSpeed = "0";
    this.getWardTotalCards(this.selectedZone);
    this.getWardDisatnceTimeByLine(this.selectedZone);
  }

  setWorkNotStarted() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "setWorkNotStarted");
    for (let index = 1; index < this.allZones.length; index++) {
      const element = this.allZones[index];
      this.db.list("WasteCollectionInfo/" + element["zoneNo"] + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/WorkerDetails").valueChanges().subscribe((workerData) => {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "setWorkNotStarted", workerData);
        if (workerData.length == 0) {
          this.db.object("RealTimeDetails/WardDetails/" + element["zoneNo"]).set({ activityStatus: "workNotStarted", isOnDuty: "no", });
        }
      });
    }
  }

  showRemark() {
    if (this.unAssignedVehicle.length > 0) {
      for (let i = 0; i < this.unAssignedVehicle.length; i++) {
        let chkId = "chk" + i;
        let txtId = "txtVehicle" + i;
        let checkBoxElement = <HTMLInputElement>document.getElementById(chkId);
        let textBoxElement = <HTMLInputElement>document.getElementById(txtId);
        let className = textBoxElement.className;
        $("#" + txtId).removeClass(className);
        if (checkBoxElement.checked == true) {
          textBoxElement.readOnly = false;
          $("#" + txtId).addClass("remark-active");
        } else {
          textBoxElement.readOnly = true;
          $("#" + txtId).addClass("remark-de-active");
        }
      }
    }
  }

  setWardCompleted() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "setWardCompleted");
    for (let index = 1; index < this.allZones.length; index++) {
      const element = this.allZones[index];
      this.db.object("WasteCollectionInfo/" + element["zoneNo"] + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/Summary/dutyOutTime").valueChanges().subscribe((dutyOutTime) => {
        if (dutyOutTime != undefined) {
          this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "setWardCompleted", dutyOutTime);
          this.db.object("RealTimeDetails/WardDetails/" + element["zoneNo"]).set({ activityStatus: "completed", isOnDuty: "no", });
        }
      });
    }
  }

  getWardsStatusWise() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWardsStatusWise");
    let getRealTimeWardDetails = this.db.object("RealTimeDetails/WardDetails").valueChanges().subscribe((data) => {
      this.instancesList.push({ instances: getRealTimeWardDetails });
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardsStatusWise", data);
      }
      if (this.firstData == false) {
        let activeWard = 0;
        let inActiveWard = 0;
        let stoppedWard = 0;
        let completedWard = 0;
        let totalWard = this.allZones.length - 1;
        console.log("[RT-WARD-DEBUG] 2) RealTimeDetails/WardDetails me mile wards:", data == null ? 0 : Object.keys(data).length, data == null ? null : Object.keys(data));
        console.log("[RT-WARD-DEBUG] 2a) loop chalega allZones par:", this.allZones.length - 1, "wards (index 1 se)");
        for (let index = 1; index < this.allZones.length; index++) {
          let zoneNo = this.allZones[index]["zoneNo"];
          let detail = this.hiddenWardList.find(item => item.zone == zoneNo);
          if (detail == undefined) {
            /*
              Jis ward ka node RealTimeDetails/WardDetails me abhi bana nahi hai (setWorkNotStarted
              async hai) uske liye blank object le lete hain, warna undefined padhne par loop wahin
              tut jata tha aur uske baad ke saare wards list se gayab ho jate the.
            */
            let wardData = (data != null && data[zoneNo] != null) ? data[zoneNo] : {};
            let zoneName = this.allZones[index]["zoneName"].replace("Zone ", "");
            let status = wardData["activityStatus"];
            let isMic = "notActive";
            if (wardData["micStatus"] != null) {
              if (wardData["micStatus"] == "disabled") {
                isMic = "disabled";
              }
            }

            let displayOrder = 0;
            let bgColor = "";
            let iconName = "";
            let borderClass = "";
            let progressClass = "";
            if (status == "active") {
              if (wardData["isOnDuty"] == "no") {
                status = "completed";
                completedWard++;
                displayOrder = 3;
                bgColor = "#95e495";
                iconName = "fas fa-caret-right active-ward";
                borderClass = "completed-ward";
                progressClass = "progress progress-float-completed";
              }
              else {
                activeWard++;
                displayOrder = 2;
                bgColor = "white";
                iconName = "fas fa-caret-right active-ward";
                borderClass = "progress-bar  progress-success";
                progressClass = "progress progress-float";

              }

              this.zoneList.push({ zoneNo: zoneNo, zoneName: zoneName, status: status, shortIndex: index, displayOrder: displayOrder, totalLines: 0, completedLines: 0, skippedLines: 0, workPer: "0%", workPerShow: "0", borderClass: "", bgColor: bgColor, iconName: iconName, progressClass: progressClass, wardKM: "0.00", wardKMInMeter: "0", wardTime: "0.00", wardTimeInMinutes: "0", dutyOnTime: "---", dutyOffTime: "---", wardReachTime: "---", driverId: "0", helperId: "0", vehicleNo: "", isMic: isMic, lineWeight: [], totalWardLength: 0, currentLine: 0, totalCards: 0, scanedCard: 0, scanCardPercentage: 0, commercialCards: 0, residencialCards: 0, distanceCovered: 0, avgSpeed: "0" });
            } else if (status == "stopped") {
              if (wardData["isOnDuty"] == "no") {
                status = "completed";
                completedWard++;
                displayOrder = 3;
                bgColor = "#95e495";
                iconName = "fas fa-caret-right active-ward";
                borderClass = "completed-ward";
                progressClass = "progress progress-float-completed";
              }
              else {
                stoppedWard++;
                displayOrder = 1;
                bgColor = "white";
                iconName = "fas fa-caret-right stop-indication";
                borderClass = "progress-bar  progress-success";
                progressClass = "progress progress-float";
              }
              this.zoneList.push({ zoneNo: zoneNo, zoneName: zoneName, status: status, shortIndex: index, displayOrder: displayOrder, totalLines: 0, completedLines: 0, skippedLines: 0, workPer: "0%", workPerShow: "0", borderClass: "", bgColor: bgColor, iconName: iconName, progressClass: progressClass, wardKM: "0.00", wardKMInMeter: "0", wardTime: "0.00", wardTimeInMinutes: "0", dutyOnTime: "---", dutyOffTime: "---", wardReachTime: "---", driverId: "0", helperId: "0", vehicleNo: "", isMic: isMic, lineWeight: [], totalWardLength: 0, currentLine: 0, totalCards: 0, scanedCard: 0, scanCardPercentage: 0, commercialCards: 0, residencialCards: 0, distanceCovered: 0, avgSpeed: "0" });
            } else if (status == "completed") {
              completedWard++;
              this.zoneList.push({ zoneNo: zoneNo, zoneName: zoneName, status: "completed", shortIndex: index, displayOrder: 3, totalLines: 0, completedLines: 0, skippedLines: 0, workPer: "0%", workPerShow: "0", borderClass: "", bgColor: "#95e495", iconName: "fas fa-caret-right active-ward", progressClass: "progress progress-float-completed", wardKM: "0.00", wardKMInMeter: "0", wardTime: "0.00", wardTimeInMinutes: "0", dutyOnTime: "---", dutyOffTime: "---", wardReachTime: "---", driverId: "0", helperId: "0", vehicleNo: "", isMic: isMic, lineWeight: [], totalWardLength: 0, currentLine: 0, totalCards: 0, scanedCard: 0, scanCardPercentage: 0, commercialCards: 0, residencialCards: 0, distanceCovered: 0, avgSpeed: "0" });
            } else if ((status = "workNotStarted")) {
              inActiveWard++;
              this.zoneList.push({ zoneNo: zoneNo, zoneName: zoneName, status: "notStarted", shortIndex: index, displayOrder: 4, totalLines: 0, completedLines: 0, skippedLines: 0, workPer: "0%", workPerShow: "0", borderClass: "", bgColor: "rgb(221 225 221)", iconName: "fas fa-caret-right inactive-ward", progressClass: "progress progress-float", wardKM: "0.00", wardKMInMeter: "0", wardTime: "0.00", wardTimeInMinutes: "0", dutyOnTime: "---", dutyOffTime: "---", wardReachTime: "---", driverId: "0", helperId: "0", vehicleNo: "", isMic: isMic, lineWeight: [], totalWardLength: 0, currentLine: 0, totalCards: 0, scanedCard: 0, scanCardPercentage: 0, commercialCards: 0, residencialCards: 0, distanceCovered: 0, avgSpeed: "0" });
            }
            this.workerDetails.inActiveWard = inActiveWard.toString();
            this.workerDetails.stopWard = stoppedWard.toString();
            this.workerDetails.activeWard = activeWard.toString();
            this.workerDetails.completedWard = completedWard.toString();
            this.workerDetails.totalWard = totalWard.toString();
            this.applyWardStatusFromDutyCheck(zoneNo, wardData);
            let wardDetail = this.wardForWeightageList.find(item => item.zoneNo == zoneNo);
            if (wardDetail != undefined) {
              this.commonService.getWardLineWeightage(zoneNo, this.toDayDate).then((lineList: any) => {
                let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
                if (zoneDetails != undefined) {
                  zoneDetails.totalLines = Number(lineList[lineList.length - 1]["totalLines"]);
                  for (let i = 0; i < lineList.length - 1; i++) {
                    zoneDetails.lineWeight.push({ lineNo: lineList[i]["lineNo"], weightage: lineList[i]["weightage"], lineLength: lineList[i]["lineLength"], lineStatus: "", endTime: 0 });
                  }
                }
                this.getWardDetail(zoneNo);
              });
            }
            else {
              this.getWardDetail(zoneNo);
            }
          }
        }

        console.log("[RT-WARD-DEBUG] 6) loop poora hua | zoneList me aaye wards:", this.zoneList.length, this.zoneList.map(item => item.zoneNo));
        console.log("[RT-WARD-DEBUG] 6a) allZones me the:", this.allZones.length - 1, "| list me nahi aaye:", this.allZones.slice(1).filter(zone => this.zoneList.find(item => item.zoneNo == zone.zoneNo) == undefined).map(zone => zone.zoneNo));
        this.zoneList = this.commonService.transform(this.zoneList, "shortIndex");
        this.zoneList = this.commonService.transform(this.zoneList, "displayOrder");
        this.selectedZone = this.zoneList[0]["zoneNo"];
        this.selectedZoneName = this.zoneList[0]["zoneName"];
        this.workerDetails.wardNo = this.zoneList[0]["zoneNo"];
        if (this.zoneList[0]["zoneNo"].toString().includes("mkt")) {
          this.workerDetails.wardName = "Market " + this.zoneList[0]["zoneNo"].toString().replace("mkt", "");
        } else {
          this.workerDetails.wardName = "Zone " + this.selectedZoneName;
        }
        if (this.hideSpeedGraph == false) {
          this.initGrpahProperties();
          this.initTimeDistance();
          this.drawWorkProgress();
        }
        this.getWardProgress();
        this.getWardLineStatus();
        this.getVehicleStatus();
        this.firstData = true;
        this.previousWardDetailsSnapshot = data;
      } else {
        let changedZoneNos = this.getChangedZoneNos(data);
        for (let i = 0; i < changedZoneNos.length; i++) {
          let zoneNo = changedZoneNos[i];
          let wardData = (data != null && data[zoneNo] != null) ? data[zoneNo] : {};
          this.applyWardStatusFromDutyCheck(zoneNo, wardData);
        }
        let pendingZoneNos = Object.keys(this.pendingDutyOffZones);
        for (let i = 0; i < pendingZoneNos.length; i++) {
          let zoneNo = pendingZoneNos[i];
          if (changedZoneNos.indexOf(zoneNo) != -1) {
            continue;
          }
          let wardData = (data != null && data[zoneNo] != null) ? data[zoneNo] : {};
          this.applyWardStatusFromDutyCheck(zoneNo, wardData);
        }
        this.previousWardDetailsSnapshot = data;
      }
    });
  }

  getChangedZoneNos(data: any): any[] {
    let changedZoneNos = [];
    let prevData = this.previousWardDetailsSnapshot || {};
    let newData = data || {};
    for (let index = 1; index < this.allZones.length; index++) {
      let zoneNo = this.allZones[index]["zoneNo"];
      let detail = this.hiddenWardList.find(item => item.zone == zoneNo);
      if (detail != undefined) {
        continue;
      }
      let prevWard = prevData[zoneNo] || {};
      let newWard = newData[zoneNo] || {};
      if (prevWard["activityStatus"] != newWard["activityStatus"] || prevWard["isOnDuty"] != newWard["isOnDuty"] || prevWard["micStatus"] != newWard["micStatus"]) {
        changedZoneNos.push(zoneNo);
      }
    }
    return changedZoneNos;
  }

  applyWardStatusFromDutyCheck(zoneNo: any, wardData: any) {
    let dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/Summary";
    let summaryInstance = this.db.object(dbPath).valueChanges().subscribe((summaryData: any) => {
      summaryInstance.unsubscribe();
      let dutyInTime = summaryData != null ? summaryData["dutyInTime"] : null;
      let dutyOffTime = summaryData != null ? summaryData["dutyOutTime"] : null;
      let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
      if (zoneDetails == undefined) {
        return;
      }
      let isMic = "notActive";
      if (wardData["micStatus"] != null && wardData["micStatus"] == "disabled") {
        isMic = "disabled";
      }
      let status = dutyInTime == null ? "workNotStarted" : wardData["activityStatus"];
      let dutyConfirmedOff = dutyOffTime != null;

      zoneDetails.isMic = isMic;

      if (status == "active") {
        if (wardData["isOnDuty"] == "no" && dutyConfirmedOff) {
          zoneDetails.status = "completed";
          zoneDetails.displayOrder = 3;
          zoneDetails.bgColor = "#95e495";
          zoneDetails.iconName = "fas fa-caret-right active-ward";
          zoneDetails.borderClass = "completed-ward";
          zoneDetails.progressClass = "progress progress-float-completed";
        }
        else {
          zoneDetails.status = "active";
          zoneDetails.displayOrder = 2;
          zoneDetails.bgColor = "white";
          zoneDetails.iconName = "fas fa-caret-right active-ward";
          zoneDetails.borderClass = "progress-bar  progress-success";
          zoneDetails.progressClass = "progress progress-float";
        }
      } else if (status == "stopped") {
        if (wardData["isOnDuty"] == "no" && dutyConfirmedOff) {
          zoneDetails.status = "completed";
          zoneDetails.displayOrder = 3;
          zoneDetails.bgColor = "#95e495";
          zoneDetails.iconName = "fas fa-caret-right active-ward";
          zoneDetails.borderClass = "completed-ward";
          zoneDetails.progressClass = "progress progress-float-completed";
        }
        else {
          zoneDetails.status = "stopped";
          zoneDetails.displayOrder = 1;
          zoneDetails.bgColor = "white";
          zoneDetails.iconName = "fas fa-caret-right stop-indication";
          zoneDetails.borderClass = "progress-bar  progress-success";
          zoneDetails.progressClass = "progress progress-float";
        }
      } else if (status == "completed") {
        if (dutyConfirmedOff) {
          zoneDetails.status = "completed";
          zoneDetails.displayOrder = 3;
          zoneDetails.bgColor = "#95e495";
          zoneDetails.iconName = "fas fa-caret-right active-ward";
          zoneDetails.borderClass = "completed-ward";
          zoneDetails.progressClass = "progress progress-float-completed";
        }
        else {
          zoneDetails.status = "active";
          zoneDetails.displayOrder = 2;
          zoneDetails.bgColor = "white";
          zoneDetails.iconName = "fas fa-caret-right active-ward";
          zoneDetails.borderClass = "progress-bar  progress-success";
          zoneDetails.progressClass = "progress progress-float";
        }
      } else {
        zoneDetails.status = "notStarted";
        zoneDetails.displayOrder = 4;
        zoneDetails.bgColor = "rgb(221 225 221)";
        zoneDetails.iconName = "fas fa-caret-right inactive-ward";
        zoneDetails.borderClass = "progress-bar  progress-success";
        zoneDetails.progressClass = "progress progress-float";
      }

      let isPendingDutyOff = false;
      if ((status == "active" || status == "stopped") && wardData["isOnDuty"] == "no" && !dutyConfirmedOff) {
        isPendingDutyOff = true;
      }
      if (status == "completed" && !dutyConfirmedOff) {
        isPendingDutyOff = true;
      }
      if (isPendingDutyOff) {
        this.pendingDutyOffZones[zoneNo] = true;
      } else {
        delete this.pendingDutyOffZones[zoneNo];
      }

      if (this.selectedZone == zoneNo) {
        if (zoneDetails.status != "stopped") {
          this.workerDetails.currentHaltTime = "0:00";
        } else {
          if (this.todayHaltList.length > 0) {
            this.workerDetails.currentHaltTime = this.commonService.getHrs(this.todayHaltList[this.todayHaltList.length - 1]["duration"]);
          }
        }
      }

      let activeWard = 0;
      let stoppedWard = 0;
      let completedWard = 0;
      let inActiveWard = 0;
      for (let i = 0; i < this.zoneList.length; i++) {
        let currentStatus = this.zoneList[i]["status"];
        if (currentStatus == "active") {
          activeWard++;
        } else if (currentStatus == "stopped") {
          stoppedWard++;
        } else if (currentStatus == "completed") {
          completedWard++;
        } else if (currentStatus == "notStarted") {
          inActiveWard++;
        }
      }
      this.workerDetails.activeWard = activeWard.toString();
      this.workerDetails.stopWard = stoppedWard.toString();
      this.workerDetails.completedWard = completedWard.toString();
      this.workerDetails.inActiveWard = inActiveWard.toString();

      this.zoneList = this.commonService.transform(this.zoneList, "shortIndex");
      this.zoneList = this.commonService.transform(this.zoneList, "displayOrder");
    });
  }

  getWardDetail(zoneNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWardDetail");
    let dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/Summary";
    let summaryDataUpate = this.db.object(dbPath).valueChanges().subscribe((summaryData) => {
      if (summaryData != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardDetail", summaryData);
        this.instancesList.push({ instances: summaryDataUpate });
        let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
        if (zoneDetails != undefined) {
          if (summaryData["workPercentage"] != null) {
            if (zoneDetails.lineWeight.length > 0) {
              if (this.userType == "External User") {
                if (summaryData["updatedWorkPercentage"] != null) {
                  let updatedWorkPercentage = Math.round(summaryData["updatedWorkPercentage"]);
                  if (updatedWorkPercentage > 100) {
                    updatedWorkPercentage = 100;
                  }
                  zoneDetails.workPer = updatedWorkPercentage + "%";
                  zoneDetails.workPerShow = updatedWorkPercentage + " %";
                }
                else {
                  this.getWorkPercentage(zoneNo);
                }
              }
              else {
                this.getWorkPercentage(zoneNo);
              }
            }
            else {
              let workPercentage = Math.round(summaryData["workPercentage"]);
              if (workPercentage > 100) {
                workPercentage = 100;
              }
              zoneDetails.workPer = workPercentage + "%";
              zoneDetails.workPerShow = workPercentage + " %";
              if (this.userType == "External User") {
                if (summaryData["updatedWorkPercentage"] != null) {
                  let updatedWorkPercentage = Math.round(summaryData["updatedWorkPercentage"]);
                  if (updatedWorkPercentage > 100) {
                    updatedWorkPercentage = 100;
                  }
                  zoneDetails.workPer = updatedWorkPercentage + "%";
                  zoneDetails.workPerShow = updatedWorkPercentage + " %";
                }

              }
              if (summaryData["completedLines"] != null) {
                zoneDetails.completedLines = summaryData["completedLines"];
              }
              if (summaryData["wardCoveredDistance"] != null) {
                //zoneDetails.wardKM = (parseFloat(summaryData["wardCoveredDistance"]) / 1000).toFixed(2);
                //zoneDetails.wardKMInMeter = summaryData["wardCoveredDistance"];

              }
              this.getCurrentLine(zoneNo);
            }
            if (zoneDetails.status == "completed")
              zoneDetails.borderClass = "completed-ward";
            else zoneDetails.borderClass = "progress-bar  progress-success";
          }
          if (summaryData["dutyInTime"] != null) {
            zoneDetails.dutyOnTime = summaryData["dutyInTime"];
          } else {
            zoneDetails.dutyOnTime = "---";
          }
          if (summaryData["dutyOnImage"] != null) {
            zoneDetails.dutyOnImage = summaryData["dutyOnImage"];
          } else {
            zoneDetails.dutyOnImage = "---";
          }
          if (summaryData["dutyOutTime"] != null) {
            zoneDetails.dutyOffTime = summaryData["dutyOutTime"];
          } else {
            zoneDetails.dutyOffTime = "---";
          }
          if (summaryData["dutyOutImage"] != null) {
            zoneDetails.dutyOffImage = summaryData["dutyOutImage"];
          } else {
            zoneDetails.dutyOffImage = "---";
          }
          if (summaryData["wardReachedOn"] != null) {
            zoneDetails.wardReachTime = this.commonService.tConvert(summaryData["wardReachedOn"]);
          }
          if (summaryData["vehicleCurrentLocation"] != null) {
            zoneDetails.vehicleCurrentLocation =
              summaryData["vehicleCurrentLocation"];
          }
          if (summaryData["trip"] != null) {
            this.getWardTrips(zoneNo);
            //zoneDetails.tripCount = summaryData["trip"];
          }
          if (summaryData["skippedLines"] != null) {
            zoneDetails.skippedLines = summaryData["skippedLines"];
          }
          if (this.userType != "External User" && summaryData["updatedWorkPercentage"] != null && zoneDetails.lineWeight.length == 0) {
            this.setActualLineCount(zoneNo);
          }
          if (zoneDetails.driverId == "0") {
            dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/WorkerDetails/driver";
            let driverDataInstance = this.db.object(dbPath).valueChanges().subscribe((driverData) => {
              driverDataInstance.unsubscribe();
              if (driverData != null) {
                this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardDetail", driverData);
                zoneDetails.driverId = driverData;
              }
            });

            dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/WorkerDetails/driverName";
            let driverNameInstance = this.db.object(dbPath).valueChanges().subscribe((driverData) => {
              driverNameInstance.unsubscribe();
              if (driverData != null) {
                this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardDetail", driverData);
                zoneDetails.driverName = driverData;
              }
            });
          }
          if (zoneDetails.helperId == "0") {
            dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/WorkerDetails/helper";
            let helperDataInstance = this.db.object(dbPath).valueChanges().subscribe((helperData) => {
              helperDataInstance.unsubscribe();
              if (helperData != null) {
                this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardDetail", helperData);
                zoneDetails.helperId = helperData;
              }
            });
            dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/WorkerDetails/helperName";
            let helperNameInstance = this.db.object(dbPath).valueChanges().subscribe((helperData) => {
              helperNameInstance.unsubscribe();
              if (helperData != null) {
                this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardDetail", helperData);
                zoneDetails.helperName = helperData;
              }
            });
          }
          if (zoneDetails.vehicleNo == "") {
            dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/WorkerDetails/vehicle";
            let vehicleDataInstance = this.db.object(dbPath).valueChanges().subscribe((vehicleData) => {
              vehicleDataInstance.unsubscribe();
              if (vehicleData != null) {
                this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardDetail", vehicleData);
                zoneDetails.vehicleNo = vehicleData;
              }
            });
          }
          if (zoneNo == this.selectedZone) {
            if (summaryData["wardReachedOn"] != null) {
              this.workerDetails.wardReachTime = summaryData["wardReachedOn"];
            }
            if (summaryData["trip"] != null) {
              this.workerDetails.tripCount = summaryData["trip"];
            }
            else {
              this.workerDetails.tripCount = "0";
            }
            if (summaryData["completedLines"] != null) {
              this.workerDetails.completedLines = summaryData["completedLines"];
            }
            if (summaryData["skippedLines"] != null) {
              this.workerDetails.skippedLines = summaryData["skippedLines"];
            }
            if (summaryData["vehicleCurrentLocation"] == "Ward In") {
              $(this.vehicleStatusH3).css("color", "green");
              $(this.vehicleStatusH31).css("color", "green");
            } else {
              $(this.vehicleStatusH3).css("color", "red");
              $(this.vehicleStatusH31).css("color", "red");
            }
            if (summaryData["wardCoveredDistance"] != null) {
              // this.workerDetails.wardKM = (parseFloat(summaryData["wardCoveredDistance"]) / 1000).toFixed(2);
              // this.workerDetails.wardKMInMeter = summaryData["wardCoveredDistance"];
            }
            if (this.showScanCardWidget == true) {
              if (zoneDetails.totalCards == "0") {
                this.getWardTotalCards(zoneNo);
              }
              else {
                this.workerDetails.totalCards = zoneDetails.totalCards;
                this.workerDetails.scanedCard = zoneDetails.scanedCard;
                this.workerDetails.commercialCards = zoneDetails.commercialCards;
                this.workerDetails.residencialCards = zoneDetails.residencialCards;
                this.workerDetails.scanCardPercentage = zoneDetails.scanCardPercentage.toFixed(2) + "%";
              }
            }
            if (zoneDetails.distanceCovered != 0) {
              this.workerDetails.wardKM = zoneDetails.wardKM;
              this.workerDetails.wardTime = zoneDetails.wardTime;
              this.workerDetails.avgSpeed = zoneDetails.avgSpeed;
            }
            else {
              this.getWardDisatnceTimeByLine(zoneNo);
            }
            setTimeout(() => {
              this.getEmployeeData();
            }, 1500);
            this.getDistanceCovered(zoneNo);
            this.showHaltTime();
            this.getWardInTime();
            //this.getWardInTimeByLine(zoneNo);
            this.getRemarks(zoneNo);
            this.getTotalTime(zoneNo);
            this.getWardProgress();
            this.getVehicleStatus();

          }
        }
      }
    });
  }


  getScanedCards(zoneNo: any) {
    let dbPath = "HousesCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    //let dbPath = "HousesCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/2025-11-16";
    let totalScanCardInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      totalScanCardInstance.unsubscribe();
      if (data != null) {
        let keyArray = Object.keys(data);

        const promises = [];
        for (let i = 0; i <= keyArray.length; i++) {
          let cardNumber = keyArray[i];
          promises.push(Promise.resolve(this.getScanCardType(cardNumber)));
        }
        Promise.all(promises).then((results) => {
          let merged = [];
          for (let i = 0; i < results.length; i++) {
            if (results[i]["status"] == "success") {
              merged = merged.concat(results[i]["data"]);
            }
          }
          let cardDiff = 0;
          let totalScanned = 0;
          let commercialCards = 0;
          let residencialCards = 0;

          commercialCards = merged.filter(item => item.cardType == "Commercial").length;
          residencialCards = (merged.filter(item => item.cardType == "Residential").length - cardDiff);
          totalScanned = commercialCards + residencialCards;

          if (Number(this.workerDetails.totalCards) <= totalScanned) {
            cardDiff = totalScanned - Number(this.workerDetails.totalCards);
          }

          let scanCardPercentage = (totalScanned / Number(this.workerDetails.totalCards)) * 100;
          if (scanCardPercentage > 100) {
            scanCardPercentage = 100;
          }

          let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
          if (zoneDetails != undefined) {
            zoneDetails.scanedCard = totalScanned;
            zoneDetails.commercialCards = commercialCards;
            zoneDetails.residencialCards = residencialCards;
            zoneDetails.scanCardPercentage = scanCardPercentage;
            this.workerDetails.scanedCard = totalScanned.toString();
            this.workerDetails.scanCardPercentage = scanCardPercentage.toFixed(2) + "%";
            this.workerDetails.commercialCards = commercialCards.toString();
            this.workerDetails.residencialCards = residencialCards.toString();
          }
        });
      }
    });
  }

  getScanCardType(cardNumber: any) {
    return new Promise((resolve) => {
      let dbPath = "CardTypeMapping/" + cardNumber + "/cardType";
      let cardTypeInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
        cardTypeInstance.unsubscribe();
        let obj = {};
        if (data != null) {
          obj = { cardNumber: cardNumber, cardType: data.toString() };
          resolve({ status: "success", data: obj });
        }
        else {
          resolve({ status: "fail", data: obj });
        }
      });
    });
  }

  getWardTotalCards(zoneNo: any) {
    const isHisarCommercial =
      this.cityName.toLowerCase().trim() === 'hisar' &&
      /^Commercial-\d+$/.test(zoneNo);

    let dbPath = isHisarCommercial
      ? "CommercialWardData/TotalHouseCount/" + zoneNo
      : "EntitySurveyData/TotalHouseCount/" + zoneNo;
    let totalCardInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      totalCardInstance.unsubscribe();
      if (data != null) {
        let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
        if (zoneDetails != undefined) {
          zoneDetails.totalCards = Number(data);
          if (zoneNo == this.selectedZone) {
            this.workerDetails.totalCards = data.toString();
            this.getScanedCards(zoneNo);
          }
        }
      }
    });
  }

  getWardTrips(zoneNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWardTrips");
    let dbPath = "WardTrips/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/" + zoneNo;
    let tripInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      tripInstance.unsubscribe();
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardTrips", data);
        let keyArray = Object.keys(data);
        let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
        if (zoneDetails != undefined) {
          zoneDetails.tripCount = keyArray.length;
          this.workerDetails.tripCount = zoneDetails.tripCount;
        }
      }
    });
  }

  getCurrentLine(zoneNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getCurrentLine");
    if (zoneNo == this.selectedZone) {
      let lastLineDone = this.db.object("WasteCollectionInfo/LastLineCompleted/" + this.selectedZone).valueChanges().subscribe((lastLine) => {
        lastLineDone.unsubscribe();
        if (lastLine != null) {
          this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getCurrentLine", lastLine);
          this.workerDetails.currentLine = (Number(lastLine) + 1).toString();
        }
      });
    }
  }

  getWorkPercentage(zoneNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWorkPercentage");
    let dbPath = "WasteCollectionInfo/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/LineStatus";
    let lineStatusInstance = this.db.object(dbPath).valueChanges().subscribe(
      lineStatusData => {
        lineStatusInstance.unsubscribe();
        if (lineStatusData != null) {
          this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWorkPercentage", lineStatusData);
        }
        lineStatusData = this.getActualLineStatus(lineStatusData);
        let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
        if (zoneDetails != undefined) {
          if (lineStatusData == null) {
            zoneDetails.workPer = "0%";
            zoneDetails.workPerShow = "0 %";
          }
          else {
            let keyArray = Object.keys(lineStatusData);
            for (let i = 0; i < keyArray.length; i++) {
              let lineNo = keyArray[i];
              let lineWeightDetail = zoneDetails.lineWeight.find(item => item.lineNo == lineNo);
              if (lineWeightDetail != undefined) {
                lineWeightDetail.lineStatus = lineStatusData[lineNo]["Status"];
                if (lineStatusData[lineNo]["end-time"] != null) {
                  let date = new Date(this.toDayDate + " " + lineStatusData[lineNo]["end-time"]);
                  let timeSpan = date.getTime();
                  lineWeightDetail.endTime = timeSpan;
                }
              }
            }
            this.getCompletedLinesAndCoveredLength(zoneNo);
          }
        }
      }
    );
  }

  getCompletedLinesAndCoveredLength(zoneNo: any) {
    let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
    if (zoneDetails != undefined) {
      let lines = zoneDetails.lineWeight;
      if (lines.length > 0) {
        let percentage = 0;
        let skippedLines = 0;
        let skippedPercentage = 0;
        let lineLength = 0;
        let actualLineCompleted = 0;
        let lastLineNo = 0;
        for (let i = 0; i < lines.length; i++) {
          let lineNo = lines[i]["lineNo"];
          if (lines[i]["lineStatus"] == "LineCompleted") {

            lastLineNo = lineNo;
            actualLineCompleted++;
            lineLength += Number(lines[i]["lineLength"]);
            let lineWeight = Number(lines[i]["weightage"]);
            percentage += (100 / Number(zoneDetails.totalLines)) * lineWeight;
          }
          else if (lines[i]["lineStatus"] == "Skipped") {
            skippedLines++;
          }
        }
        if (skippedLines > 0) {
          zoneDetails.skippedLines = skippedLines;
          skippedPercentage = 100 - ((skippedLines / Number(zoneDetails.totalLines)) * 100);
          if (percentage > skippedPercentage) {
            percentage = skippedPercentage;
          }
        }
        if (percentage > 100) {
          percentage = 100;
        }

        zoneDetails.workPer = percentage.toFixed(0) + "%";
        zoneDetails.workPerShow = percentage.toFixed(0) + " %";

        zoneDetails.completedLines = Number(((Number(percentage.toFixed(0)) * zoneDetails.totalLines) / 100).toFixed(0));
        zoneDetails.coveredLength = (lineLength / 1000).toFixed(2);
        zoneDetails.coveredLengthInMeter = lineLength;

        let lineDifference = zoneDetails.completedLines - actualLineCompleted;
        if (lineDifference == 0) {
          zoneDetails.coveredLength = (lineLength / 1000).toFixed(2);
          zoneDetails.coveredLengthInMeter = lineLength;
          zoneDetails.currentLine = zoneDetails.completedLines + 1;
        }
        else {
          let currentLine = lastLineNo;
          for (let j = (lastLineNo + 1); j <= (lastLineNo + lineDifference); j++) {
            if (lines[j] != null) {
              if (lines[j]["lineLength"] != null) {
                lineLength += Number(lines[j]["lineLength"]);
              }
            }
          }
          zoneDetails.coveredLength = (lineLength / 1000).toFixed(2);
          zoneDetails.coveredLengthInMeter = lineLength;
          zoneDetails.currentLine = currentLine + 1;
        }
        this.getWardCurrentLine(zoneDetails, lines, lineDifference);
        if (this.selectedZone == zoneNo) {
          this.workerDetails.completedLines = zoneDetails.completedLines;
          // this.workerDetails.wardKM = zoneDetails.coveredLength;
          // this.workerDetails.wardKMInMeter = zoneDetails.coveredLengthInMeter;
        }
      }
    }
  }

  getWardCurrentLine(zoneDetails: any, lines: any, lineDifference: any) {
    lines = lines.sort((a, b) => b.endTime > a.endTime ? 1 : -1);
    let currentLine = Number(lines[0]["lineNo"]);
    if (currentLine == zoneDetails.totalLines) {
      currentLine = 0;
    }
    for (let i = 0; i < lineDifference; i++) {
      currentLine++;
      if (currentLine == zoneDetails.totalLines) {
        currentLine = 1;
      }
    }
    zoneDetails.currentLine = currentLine + 1;
    if (zoneDetails.zoneNo == this.selectedZone) {
      this.workerDetails.currentLine = zoneDetails.currentLine;
    }
  }

  getTotalTime(zoneNo: any) {
    this.workerDetails.startTime = "---";
    this.workerDetails.endTime = "---";
    this.workerDetails.totalTime = "0 hr 0 min";
    let zoneDetails = this.zoneList.find((item) => item.zoneNo == zoneNo);
    if (zoneDetails != undefined) {
      let startTime = zoneDetails.dutyOnTime;
      let startList = startTime.split(",");
      if (startList.length > 1) {
        $(this.dutyDetail).show();
      } else {
        $(this.dutyDetail).hide();
      }

      let sTime = this.commonService.tConvert(startList[startList.length - 1]);
      this.workerDetails.startTime = sTime;

      if (zoneDetails.wardReachTime != "---") {
        let reachOnList = zoneDetails.wardReachTime.split(",");
        let rTime = this.commonService.tConvert(
          reachOnList[reachOnList.length - 1]
        );
        this.workerDetails.wardReachTime = rTime;
      }

      if (zoneDetails.dutyOffTime == "---") {
        this.workerDetails.endTime = "---";
        let dat1 = new Date(this.toDayDate + " " + startTime);
        let dat2 = new Date();
        let totalMinutes = this.commonService.timeDifferenceMin(dat2, dat1);
        this.workerDetails.totalTime = this.commonService.getHrsFull(totalMinutes);
      } else {
        let endTime = zoneDetails.dutyOffTime;
        let endList = endTime.split(",");
        if (endList[startList.length - 1] != null) {
          let eTime = this.commonService.tConvert(endList[endList.length - 1]);
          this.workerDetails.endTime = eTime;
        } else {
          this.workerDetails.endTime = "---";
        }

        if (startList.length > 0) {
          let totalMinutes = 0;
          for (let i = 0; i < startList.length; i++) {
            let startMinutes = startList[i];
            let endMinutes = endList[i];
            if (endMinutes == undefined) {
              let dat1 = new Date(this.toDayDate + " " + startMinutes);
              let dat2 = new Date();
              totalMinutes += this.commonService.timeDifferenceMin(dat2, dat1);
            } else {
              let dat1 = new Date(this.toDayDate + " " + startMinutes);
              let dat2 = new Date(this.toDayDate + " " + endMinutes);
              totalMinutes += this.commonService.timeDifferenceMin(dat2, dat1);
            }
          }
          this.workerDetails.totalTime = this.commonService.getHrsFull(totalMinutes);
        }
      }
      if (zoneNo.includes('(')) {
        zoneNo = zoneNo.toString().replace("(", "~").replace(")", "");
      }
      let element = <HTMLAnchorElement>(document.getElementById("routeTrackingLink"));
      element.href = this.cityName + "/route-tracking/" + zoneNo;
      element = <HTMLAnchorElement>document.getElementById("mapsLink");
      if (this.cityName == "ajmer" && this.userType == "External User") {
        element.href = this.cityName + "/ward-route-tracking/" + zoneNo;
      }
      else {
        element.href = this.cityName + "/ward-work-tracking/" + zoneNo;
      }
    }
  }

  getDistanceCovered(zoneNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getDistanceCovered");
    let dbPath = "LocationHistory/" + zoneNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/TotalCoveredDistance";
    let distanceCovered = this.db.object(dbPath).valueChanges().subscribe((distanceData) => {
      if (distanceData != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getDistanceCovered", distanceData);
        this.workerDetails.totalKM = (parseFloat(distanceData.toString()) / 1000).toFixed(2);
      }
      else {
        this.workerDetails.totalKM = "0.00";
      }
      distanceCovered.unsubscribe();
    });
  }

  // Employee Detail

  getEmployeeData() {
    let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
    if (zoneDetails != undefined) {
      let driverList = zoneDetails.driverId.toString().split(",");
      let helperList = zoneDetails.helperId.toString().split(",");
      let vehicleList = zoneDetails.vehicleNo.toString().split(",");
      this.getEmployee(driverList[driverList.length - 1], "driver");
      this.getEmployee(helperList[helperList.length - 1], "helper");
      this.workerDetails.vehicleNo = vehicleList[vehicleList.length - 1];
      this.commonService.getVehicleRegistrationNumber(vehicleList[vehicleList.length - 1], this.canExternalSeeVehicleRegNo()).then((regNo: any) => {
                          this.workerDetails.vehicleRegNo = regNo;
                      });
      this.getApplicationStatus(driverList[driverList.length - 1]);
    }
  }

  getEmployee(empId: any, empType: any) {
    this.commonService.getEmplyeeDetailByEmployeeId(empId).then((employee) => {
      if (empType == "driver") {
        this.workerDetails.driverName = employee["name"] != null ? employee["name"].toUpperCase() : "Not Assigned";
        this.workerDetails.driverMobile = employee["mobile"] != null ? employee["mobile"] : "---";
        this.workerDetails.driverImageUrl = employee["profilePhotoURL"] != null && employee["profilePhotoURL"] != "" ? employee["profilePhotoURL"] : "../../assets/img/internal-user.png";
      } else {
        this.workerDetails.helperName = employee["name"] != null ? employee["name"].toUpperCase() : "Not Assigned";
        this.workerDetails.helperMobile = employee["mobile"] != null ? employee["mobile"] : "---";
        this.workerDetails.helperImageUrl = employee["profilePhotoURL"] != null && employee["profilePhotoURL"] != "" ? employee["profilePhotoURL"] : "../../assets/img/internal-user.png";
      }
    });
  }

  fillWardDetail() {
    this.workerDetails.startTime = "---";
    this.workerDetails.endTime = "---";
    this.workerDetails.wardReachTime = "---";
    this.workerDetails.tripCount = "0";
    this.workerDetails.vehicleCurrentLocation = "---";
    this.workerDetails.wardEndTime = "---";
    this.workerDetails.avgSpeed = "0";
    this.workerDetails.wardKMInMeter = "0";
    this.workerDetails.totalCards = "0";
    this.workerDetails.scanedCard = "0";
    this.workerDetails.scanCardPercentage = "0%";
    this.workerDetails.commercialCards = "0";
    this.workerDetails.residencialCards = "0";
    this.workerDetails.wardKM = "0";
    this.workerDetails.wardTime = "0 hr 0 min";
    this.workerDetails.avgSpeed = "0";
    this.employeeDetail = [];
    /*
        if (this.currentInstanceList.length > 0) {
          for (let i = 0; i < this.currentInstanceList.length; i++) {
            this.currentInstanceList[i]["instances"].unsubscribe();
          }
        }
        */

    let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
    if (zoneDetails != undefined) {
      this.workerDetails.wardReachTime = zoneDetails.wardReachTime;
      //this.workerDetails.wardKM = zoneDetails.wardKM;
      //this.workerDetails.wardKMInMeter = zoneDetails.wardKMInMeter;
      if (zoneDetails.lineWeight.length == 0) {
        this.getCurrentLine(this.selectedZone);
      }
      if (this.showScanCardWidget == true) {
        if (zoneDetails.totalCards == "0") {
          this.getWardTotalCards(this.selectedZone);
        }
        else {
          this.workerDetails.totalCards = zoneDetails.totalCards.toString();
          this.workerDetails.scanedCard = zoneDetails.scanedCard;
          this.workerDetails.commercialCards = zoneDetails.commercialCards;
          this.workerDetails.residencialCards = zoneDetails.residencialCards;
          this.workerDetails.scanCardPercentage = zoneDetails.scanCardPercentage.toFixed(2) + "%";
        }
      }
      if (zoneDetails.distanceCovered != 0) {
        this.workerDetails.wardKM = zoneDetails.wardKM;
        this.workerDetails.wardTime = zoneDetails.wardTime;
        this.workerDetails.avgSpeed = zoneDetails.avgSpeed;
      }
      else {
        this.getWardDisatnceTimeByLine(this.selectedZone);
      }
    }
    this.time = [];
    this.distance = [];
    this.initGrpahProperties();
    this.drawWorkProgress();
    this.getEmployeeData();
    this.getDistanceCovered(this.selectedZone);
    this.showHaltTime();
    this.getWardInTime();
    this.getRemarks(this.selectedZone);
    this.getTotalTime(this.selectedZone);
    this.getWardTrips(this.selectedZone);
    this.getWardProgress();
    this.checkTodayWorkStatus();
    this.getVehicleStatus();
  }

  getWardInTime() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWardInTime");
    if (this.wardInInfo != undefined) {
      this.wardInInfo.unsubscribe();
    }
    // this.workerDetails.wardTime = "0 hr 0 min";
    this.workerDetails.vehicleCurrentLocation = "---";
    this.totalMinutesInWard = 0;
    let dbPath = "GeoGraphicallySurfingHistory/" + this.selectedZone + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "";
    this.wardInInfo = this.db.object(dbPath).valueChanges().subscribe((data) => {
      this.instancesList.push({ instances: this.wardInInfo });
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardInTime", data);
        let keyArray = Object.keys(data);
        if (keyArray.length > 0) {
          let tripCount = 0;
          let vehicleLocation = data[keyArray[keyArray.length - 1]].replace("-in", "").replace("-out", "");
          if (vehicleLocation != "ward") {
            let dbLocationPath = "Defaults/GeoLocations/FixedLocations/" + vehicleLocation + "/name";
            let locationDetail = this.db.object(dbLocationPath).valueChanges().subscribe((locationPath) => {
              locationDetail.unsubscribe();
              if (locationPath != null) {
                this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardInTime", locationPath);
                this.workerDetails.vehicleCurrentLocation = locationPath.toString() + " " + data[keyArray[keyArray.length - 1]].replace(vehicleLocation + "-", "");
              }
              if (this.workerDetails.vehicleCurrentLocation == "ward in") {
                $(this.vehicleStatusH3).css("color", "green");
                $(this.vehicleStatusH31).css("color", "green");
              } else {
                $(this.vehicleStatusH3).css("color", "red");
                $(this.vehicleStatusH31).css("color", "red");
              }
            });
          } else {
            this.workerDetails.vehicleCurrentLocation = data[keyArray[keyArray.length - 1]].replace("-", " ");
            if (this.workerDetails.vehicleCurrentLocation == "ward in") {
              $(this.vehicleStatusH3).css("color", "green");
              $(this.vehicleStatusH31).css("color", "green");
            } else {
              $(this.vehicleStatusH3).css("color", "red");
              $(this.vehicleStatusH31).css("color", "red");
            }
          }

          for (let i = 0; i < keyArray.length; i++) {
            let index = keyArray[i];
            let remark = data[index];
            if (remark == "collectionPoint1-in") {
              tripCount = tripCount + 1;
            } else if (remark == "collectionPoint2-in") {
              tripCount = tripCount + 1;
            } else if (remark == "dumpingYard-in") {
              tripCount = tripCount + 1;
            } else if (remark == "plant-in") {
              tripCount = tripCount + 1;
            }
          }
        }
      }
    });
  }

  getWardProgress() {
    let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
    if (zoneDetails != undefined) {
      if (zoneDetails.completedLines != null) {
        this.workerDetails.completedLines = zoneDetails.completedLines;
      }
      if (zoneDetails.skippedLines != null) {
        this.workerDetails.skippedLines = zoneDetails.skippedLines;
      }
      if (zoneDetails.totalLines != null) {
        this.workerDetails.totalLines = zoneDetails.totalLines;
      }
      if (zoneDetails.coveredLength != null) {
        // this.workerDetails.wardKM = zoneDetails.coveredLength;
        // this.workerDetails.wardKMInMeter = zoneDetails.coveredLengthInMeter;
      }
      this.workerDetails.currentLine = zoneDetails.currentLine;
    }
  }

  // Remarks


  saveRemarks() {
    if ($(this.drpRemark).val() == "0") {
      this.commonService.setAlertMessage("error", "Please select remark topic !!!");
      return;
    }

    if ($(this.txtRemark).val() == "") {
      this.commonService.setAlertMessage("error", "Please enter remark !!!");
      return;
    }

    this.$Key = $(this.key).val();
    this.category = $(this.drpRemark).val();
    this.remark = $(this.txtRemark).val();
    let time = new Date().toLocaleTimeString();
    let image = "";
    if (this.category == "1") {
      image = "t-vehicle.png";
    } else if (this.category == "2") {
      image = "device-issue.png";
    } else if (this.category == "3") {
      image = "location-issue.png";
    } else if (this.category == "4") {
      image = "fast-working.png";
    } else if (this.category == "5") {
      image = "halt.png";
    } else if (this.category == "6") {
      image = "general-halt.png";
    }

    let dbPath = "Remarks/" + this.selectedZone + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    const remark = {
      $Key: this.$Key,
      userId: this.userId,
      category: this.category,
      remark: this.remark,
      time: time,
      image: image,
    };

    if (this.$Key == "0") {
      this.usrService.addRemarks(remark, dbPath);
      this.commonService.setAlertMessage("success", "Remark added successfully !!!");
    } else {
      this.usrService.UpdateRemarks(remark, dbPath);
      this.commonService.setAlertMessage("success", "Remark updated successfully !!!");
    }
    $(this.drpRemark).val("0");
    $(this.txtRemark).val("");
    $(this.key).val("0");
  }

  getRemarks(wardNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getRemarks");
    $(this.key).val("0");
    this.remarkList = [];
    let dbPath = "Remarks/" + wardNo + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    let remarkData = this.db.object(dbPath).valueChanges().subscribe((Data) => {
      this.instancesList.push({ instances: remarkData });
      if (wardNo == this.selectedZone) {
        this.remarkList = [];
        if (Data != null) {
          this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getRemarks", Data);
          var keyArray = Object.keys(Data);
          for (let i = 0; i < keyArray.length; i++) {
            let index = keyArray[i];
            this.remarkList.push({ key: index, topic: Data[index]["category"], remark: Data[index]["remark"], time: Data[index]["time"], image: Data[index]["image"], loginId: this.userId, userId: Data[index]["userId"], });
          }
        }
      }
    });
  }

  getFixedGeoLocation() {
    this.fixdGeoLocations = JSON.parse(localStorage.getItem("fixedLocation"));
    if (this.fixdGeoLocations != null) {
      if (this.fixdGeoLocations.length > 0) {
        for (let i = 0; i < this.fixdGeoLocations.length; i++) {
          let Lat = this.fixdGeoLocations[i]["lat"];
          let Lng = this.fixdGeoLocations[i]["lng"];
          let markerURL = "../../../assets/img/" + this.fixdGeoLocations[i]["img"];
          let contentString = "<b>" + this.fixdGeoLocations[i]["name"] + "</b>: " + this.fixdGeoLocations[i]["address"];
          let scaledHeight = 50;
          let scaledWidth = 50;
          let point1 = 0;
          let point2 = 0;
          this.setMarker(0, Lat, Lng, markerURL, "", contentString, this.mapHalt, scaledHeight, scaledWidth, point1, point2, false, "fixed");
        }
      }
    }
  }

  // Halt Time

  showHaltTime() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "showHaltTime");
    this.todayHaltList = [];
    this.workerDetails.currentHaltTime = "0:00";
    this.workerDetails.haltTime = "0:00";
    if (this.haltInfoData != undefined) {
      this.haltInfoData.unsubscribe();
    }
    let haltInfoPath = "HaltInfo/" + this.selectedZone + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    this.haltInfoData = this.db.object(haltInfoPath).valueChanges().subscribe((haltData) => {
      this.instancesList.push({ instances: this.haltInfoData });
      this.todayHaltList = [];
      if (haltData != undefined) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "showHaltTime", haltData);
        let dutyStartTime = "";
        let compairDate = new Date(this.toDayDate);
        let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
        if (zoneDetails != undefined) {
          let startTime = zoneDetails.dutyOnTime;
          let startList = startTime.split(",");
          dutyStartTime = startList[0].trim();
          compairDate = new Date(this.toDayDate + " " + dutyStartTime);

        }
        let totalBreak = 0;
        this.workerDetails.currentHaltTime = "0:00";
        if (haltData != null) {
          let keyArray = Object.keys(haltData);
          for (let i = 0; i < keyArray.length; i++) {
            let time = keyArray[i];
            let haltDate = new Date(this.toDayDate + " " + time);
            let isHalt = true;

            if (haltDate < compairDate) {
              isHalt = false;
            }
            if (i < keyArray.length - 1) {
              if (new Date(this.toDayDate + " " + keyArray[i + 1]) < new Date(this.toDayDate + " " + haltData[time]["endTime"])) {
                isHalt = false;
              }
            }
            if (isHalt == true) {
              if (haltData[time]["haltType"] != "network-off") {
                if (haltData[time]["location"] != null) {
                  let latlng = haltData[time]["location"].split(":")[1].split(",");
                  let lt = $.trim(latlng[0]).replace("(", "");
                  let lg = $.trim(latlng[1]).replace(")", "");
                  let duration = haltData[time]["duration"] != undefined ? haltData[time]["duration"] : 0;
                  if (duration > this.minHalt) {
                    totalBreak += duration;
                  }
                  let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
                  if (zoneDetails != undefined) {
                    this.workerDetails.haltTime = this.commonService.getHrs(totalBreak);

                    let breakBGColor = this.getMarkerName(duration);
                    $(this.totalHaltH3).css("color", this.commonService.getHrs(totalBreak));
                    let activeClass = "halt-data-theme";
                    if (this.todayHaltList.length == 0) {
                      activeClass = "halt-data-theme active";
                    }
                    this.todayHaltList.push({ time: haltData[time]["startTime"], duration: duration, type: haltData[time]["haltType"], location: haltData[time]["locality"], lat: lt, lng: lg, breakBGColor: breakBGColor, activeClass: activeClass, });
                    if (i == keyArray.length - 1) {
                      if (zoneDetails.status == "stopped") {
                        let lastDuration = haltData[time]["duration"] != undefined ? haltData[time]["duration"] : 0;
                        this.workerDetails.currentHaltTime = this.commonService.getHrs(lastDuration);
                        $(this.currentHaltH3).css("color", this.getMarkerName(duration));
                      } else {
                        this.workerDetails.currentHaltTime = "0:00";
                        $(this.currentHaltH3).css("color", this.getMarkerName(0));
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });
  }
  // Halt Detail

  setMapHalt() {
    let mapProp = this.commonService.mapForHaltReport();
    this.mapHalt = new google.maps.Map(document.getElementById("haltMap"), mapProp);
  }

  setWardBoundaryHalt(wardNo: string) {
    this.commonService.getWardBoundary(wardNo, this.zoneKMLHalt, 2).then((data: any) => {
      if (this.zoneKMLHalt != undefined) {
        this.zoneKMLHalt[0]["line"].setMap(null);
      }
      this.zoneKMLHalt = data;
      this.zoneKMLHalt[0]["line"].setMap(this.mapHalt);
      const bounds = new google.maps.LatLngBounds();
      for (let i = 0; i < this.zoneKMLHalt[0]["latLng"].length; i++) {
        bounds.extend({ lat: Number(this.zoneKMLHalt[0]["latLng"][i]["lat"]), lng: Number(this.zoneKMLHalt[0]["latLng"][i]["lng"]) });
      }
      this.mapHalt.fitBounds(bounds);
    });
  }

  getMarkerName(breakTime: number) {
    let markerColor: any;
    if (breakTime <= 10) {
      markerColor = "green";
    } else if (breakTime > 10 && breakTime <= 20) {
      markerColor = "orange";
    } else {
      markerColor = "red";
    }
    return markerColor;
  }

  showBreaksOnMap() {
    this.haltMarkerList = [];
    for (let index = 0; index < this.todayHaltList.length; index++) {
      if (this.todayHaltList[index]["lat"] != null) {
        let lt = this.todayHaltList[index]["lat"];
        let lg = this.todayHaltList[index]["lng"];

        let markerURL = "../../../assets/img/" + this.getMarkerName(this.todayHaltList[index]["duration"]) + ".svg";
        var markerLabel = this.todayHaltList[index]["duration"];
        let contentString = "Start Time : " + this.todayHaltList[index]["time"] + " <br/> Break Time : " + this.todayHaltList[index]["duration"];
        let scaledHeight = 50;
        let scaledWidth = 50;
        let point1 = 25;
        let point2 = 31;
        let isAnimation = false;
        if (index == 0) {
          isAnimation = true;
          scaledHeight = 90;
          scaledWidth = 90;
          point1 = 45;
          point2 = 50;
        }
        this.setMarker(0, lt, lg, markerURL, markerLabel, contentString, this.mapHalt, scaledHeight, scaledWidth, point1, point2, isAnimation, "halt");
      }
    }
  }

  // open model
  openMapModelHalt(contentHalt) {
    this.modalService.open(contentHalt, { size: "lg" });
    let windowHeight = $(window).height();
    let windowWidth = $(window).width();
    let height = (windowHeight * 90) / 100;
    let width = (windowWidth * 90) / 100;
    let mapHeight = height - 80 + "px";
    let divHeight = height - 80 + "px";
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";

    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", "26px");
    $("#haltMap").css("height", mapHeight);
    $("#divSequence").css("height", divHeight);

    this.setMapHalt();
    setTimeout(() => {
      this.setWardBoundaryHalt(this.selectedZone);
    }, 200);
    this.getFixedGeoLocation();
    this.showBreaksOnMap();
  }

  closeMapModelHalt() {
    this.modalService.dismissAll();
  }

  getHaltMap(index: any) {
    if (this.haltMarkerList.length > 0) {
      for (let i = 0; i < this.haltMarkerList.length; i++) {
        let height = 50;
        let point1 = 25;
        let point2 = 31;
        if (i == index) {
          height = 90;
          point1 = 45;
          point2 = 50;
        }
        this.haltMarkerList[i]["marker"].setMap(null);
        let lt = this.todayHaltList[i]["lat"];
        let lg = this.todayHaltList[i]["lng"];
        if (i == index) {
          this.todayHaltList[i]["activeClass"] = "halt-data-theme active";
          let markerURL = "../../../assets/img/" + this.getMarkerName(this.todayHaltList[i]["duration"]) + ".svg";
          var markerLabel = this.todayHaltList[i]["duration"];
          let contentString = "Start Time : " + this.todayHaltList[i]["time"] + " <br/> Break Time : " + this.todayHaltList[i]["duration"];
          this.setMarker(i, lt, lg, markerURL, markerLabel, contentString, this.mapHalt, height, height, point1, point2, true, "haltShow");
        } else {
          this.todayHaltList[i]["activeClass"] = "halt-data-theme";
          let markerURL = "../../../assets/img/" + this.getMarkerName(this.todayHaltList[i]["duration"]) + ".svg";
          var markerLabel = this.todayHaltList[i]["duration"];
          let contentString = "Start Time : " + this.todayHaltList[i]["time"] + " <br/> Break Time : " + this.todayHaltList[i]["duration"];
          this.setMarker(i, lt, lg, markerURL, markerLabel, contentString, this.mapHalt, height, height, point1, point2, false, "haltShow");
        }
      }
    }
  }

  getAllData(wardNo: string) {
    this.selectedZone = wardNo;
    let detail = this.zoneList.find(item => item.zoneNo == wardNo);
    if (detail != undefined) {
      this.selectedZoneName = detail.zoneName;
    }
    this.workerDetails.wardNo = wardNo;
    if (wardNo.toString().includes("mkt")) {
      this.workerDetails.wardName = wardNo.toString().replace("mkt", "Market ");
    } else {
      this.workerDetails.wardName = "Zone " + this.selectedZoneName;
    }
    this.fillWardDetail();
  }

  // open model
  openMapModelRemark(content: any, id: any) {
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 290;
    let width = 350;
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", "26px");
    if (this.remarkList.length > 0) {
      $(this.drpRemark).val(this.remarkList[id]["topic"]);
      $(this.txtRemark).val(this.remarkList[id]["remark"]);
      $(this.key).val(this.remarkList[id]["key"]);
    }
  }

  // Application Detail


  getApplicationStatus(driverID) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getApplicationStatus");
    this.applicationDataList = [];
    if (this.application != null) {
      this.application.unsubscribe();
    }
    let applicationPath = "NavigatorEventsTracking/Date/" + driverID + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    this.application = this.db.object(applicationPath).valueChanges().subscribe((applicationData) => {
      this.instancesList.push({ instances: this.application });
      if (applicationData != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getApplicationStatus", applicationData);
        this.applicationDataList = [];
        let applicationArray = Object.entries(applicationData);
        for (let index = applicationArray.length - 1; index >= 0; index--) {
          let status = applicationArray[index][1];
          let time = applicationArray[index][0];

          time = time.split(":")[0] + ":" + time.split(":")[1] + ":" + time.split(":")[2];

          this.applicationDataList.push({ time: time, status: status });
        }
        this.workerDetails.applicationStatus =
          this.applicationDataList[0]["status"];
        if (this.applicationDataList[0]["status"] == "Opened") {
          $(this.appStatusH3).css("color", "#000");
          $(this.appStatusH31).css("color", "#000");
        } else {
          $(this.appStatusH3).css("color", "red");
          $(this.appStatusH31).css("color", "red");
        }
      }
    });
  }

  // Vehicle Status Detail

  getVehicleStatus() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getVehicleStatus");
    this.vehicleStstusList = [];
    let dbPath = "GeoGraphicallySurfingHistory/" + this.selectedZone + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    let vehicleStatusInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      vehicleStatusInstance.unsubscribe();
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getVehicleStatus", data);
        this.vehicleStstusList = [];
        let keyArray = Object.keys(data);
        if (keyArray.length > 0) {
          for (let i = 0; i < keyArray.length; i++) {
            let index = keyArray[i];
            let time = index;
            let status = data[index];
            time = time.split(":")[0] + ":" + time.split(":")[1] + ":" + time.split(":")[2];
            this.vehicleStstusList.push({ time: time, status: status });
          }
        }
      }
    });
  }

  // open model
  openMapModel(content: any) {
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 870;
    let width = 350;
    height = (windowHeight * 90) / 100;
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    let divHeight = height - 26 + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", marginTop);
    $("#divStatus").css("height", divHeight);
  }

  openVehicleStatusModel(content: any) {
    if (this.workerDetails.vehicleCurrentLocation != "---") {
      this.modalService.open(content, { size: "lg" });
      let windowHeight = $(window).height();
      let height = 870;
      let width = 350;
      height = (windowHeight * 90) / 100;
      let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
      let divHeight = height - 26 + "px";
      $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
      $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
      $("div .modal-dialog-centered").css("margin-top", marginTop);
      $("#divStatus").css("height", divHeight);
    }
  }

  openDutyModel(content: any) {
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 450;
    let width = 550;
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    let divHeight = height - 26 + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", marginTop);
    $("#divStatus").css("height", divHeight);
    this.getDutyOnOff();
  }

  getDutyOnOff() {
    this.dutyStatusList = [];
    let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
    if (zoneDetails != undefined) {
      if (zoneDetails.dutyOnTime != "---") {
        let driverList = zoneDetails.driverName.toString().split(",");
        let vehicleList = zoneDetails.vehicleNo.toString().split(",");
        let dutyOnList = zoneDetails.dutyOnTime.toString().split(",");
        let dutyOffList = zoneDetails.dutyOffTime.toString().split(",");
        let reachOnList = zoneDetails.wardReachTime.toString().split(",");
        for (let i = 0; i < driverList.length; i++) {
          this.dutyStatusList.push({ name: driverList[i], dutyOn: "---", reachOn: "---", dutyOff: "---", });
          if (dutyOnList[i] != null) {
            this.dutyStatusList[i]["dutyOn"] = this.commonService.tConvert(dutyOnList[i].trim());
          }
          if (dutyOffList[i] != null) {
            this.dutyStatusList[i]["dutyOff"] = this.commonService.tConvert(dutyOffList[i].trim());
          }
          if (vehicleList[i] != null) {
            this.dutyStatusList[i]["vehicle"] = vehicleList[i];
          }
        }
        for (let i = 0; i < reachOnList.length; i++) {
          this.getReachOnTime(reachOnList[i].trim());
        }
      }
    }
  }


  openDutyOnImageModel(content: any) {
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 400;
    let width = 900;
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    let divHeight = height - 26 + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", marginTop);
    $("#divStatus").css("height", divHeight);
    this.getDutyOnImages();
  }

  getDutyOnImages() {
    this.dutyOnImageList = [];
    let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
    if (zoneDetails != undefined) {
      if (zoneDetails.dutyOnImage != "---") {
        let dutyOnList = zoneDetails.dutyOnTime.toString().split(",");
        let dutyOnImageList = zoneDetails.dutyOnImage.toString().split(",");
        for (let i = 0; i < dutyOnImageList.length; i++) {
          let imageName = dutyOnImageList[i].toString().trim();
          let imageUrl = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FDutyOnImages%2F" + this.selectedZone + "%2F" + this.currentYear + "%2F" + this.currentMonthName + "%2F" + this.toDayDate + "%2F" + imageName + "?alt=media";
          let time = "---";
          if (dutyOnList[i] != null) {
            time = dutyOnList[i];
          }
          this.dutyOnImageList.push({ imageUrl: imageUrl, time: time });
        }
      }
    }
  }


  openDutyOffImageModel(content: any) {
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 400;
    let width = 900;
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    let divHeight = height - 26 + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", marginTop);
    $("#divStatus").css("height", divHeight);
    this.getDutyOffImages();
  }

  getDutyOffImages() {
    this.dutyOffImageList = [];
    let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
    if (zoneDetails != undefined) {
      if (zoneDetails.dutyOnImage != "---") {
        let dutyOffList = zoneDetails.dutyOffTime.toString().split(",");
        let dutyOffImageList = zoneDetails.dutyOffImage.toString().split(",");
        for (let i = 0; i < dutyOffImageList.length; i++) {
          let imageName = dutyOffImageList[i].toString().trim();
          let imageUrl = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FDutyOutImages%2F" + this.selectedZone + "%2F" + this.currentYear + "%2F" + this.currentMonthName + "%2F" + this.toDayDate + "%2F" + imageName + "?alt=media";
          let time = "---";
          if (dutyOffList[i] != null) {
            time = dutyOffList[i];
          }
          this.dutyOffImageList.push({ imageUrl: imageUrl, time: time });
        }
      }
    }
  }

  getReachOnTime(reachTime: any) {
    let dat1 = new Date(this.toDayDate + " " + reachTime);
    for (let i = 0; i < this.dutyStatusList.length; i++) {
      let startDate = new Date(this.toDayDate + " " + this.dutyStatusList[i]["dutyOn"]);
      if (dat1 > startDate) {
        if (this.dutyStatusList[i]["dutyOn"] == "---") {
          this.dutyStatusList[i]["reachOn"] = this.commonService.tConvert(reachTime);
        } else {
          if (this.dutyStatusList[i]["dutyOff"] == "---") {
            this.dutyStatusList[i]["reachOn"] = this.commonService.tConvert(reachTime);
          } else {
            let endDate = new Date(this.toDayDate + " " + this.dutyStatusList[i]["dutyOff"]);
            if (dat1 < endDate) {
              this.dutyStatusList[i]["reachOn"] = this.commonService.tConvert(reachTime);
            }
          }
        }
      }
    }
  }

  closeMapModel() {
    this.modalService.dismissAll();
  }

  // Unassigned Vehicle

  // Application Detail

  getUnassignedVehicle() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getUnassignedVehicle");
    let vehiclePath = "Vehicles";
    this.unAssignedVehicle = [];
    if (this.vehicle != null) {
      this.vehicle.unsubscribe();
    }
    this.vehicle = this.db.object(vehiclePath).valueChanges().subscribe((vehicleData) => {
      this.instancesList.push({ instances: this.vehicle });
      this.unAssignedVehicle = [];
      if (vehicleData != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getUnassignedVehicle", vehicleData);
        let vehicleArray = Object.entries(vehicleData);
        let total = 0;
        for (let index = 0; index < vehicleArray.length; index++) {
          let vehicleName = vehicleArray[index][0];
          let status = vehicleArray[index][1]["status"];
          if (status == "1") {
            total += 1;
            this.workerDetails.totalUnAssignedVehicle = total.toString();
            let dbPath = "VehicleNotAssignedReasons/" + vehicleName + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
            let vehicleInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
              vehicleInstance.unsubscribe();
              let reason = "";
              let textAreaClass = "remark-de-active";
              let isChecked = false;
              let userId = this.userId;
              if (data != null) {
                this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getUnassignedVehicle", data);
                reason = data["reason"].toString();
                userId = data["userId"].toString();
                textAreaClass = "remark-active";
                isChecked = true;
              }
              this.commonService.getVehicleRegistrationNumber(vehicleName, this.canExternalSeeVehicleRegNo()).then((regNo: any) => {
                this.unAssignedVehicle.push({ name: vehicleName, regNo: regNo || '', total: 0, reason: reason, entryId: userId, userId: this.userId, textAreaClass: textAreaClass, isChecked: isChecked, });
                this.unAssignedVehicle[0]["total"] = this.unAssignedVehicle.length;
              });
            });
          }
        }
      }
      this.vehicle.unsubscribe();
    });
  }

  // Ajmer external users are shown the vehicle registration number on this page, same as internal users
  canExternalSeeVehicleRegNo() {
    return this.cityName == "ajmer" && this.userType == "External User";
  }

  // open model
  openMapModelVehicle(contentVehicle: any) {
    this.getUnassignedVehicle();
    this.modalService.open(contentVehicle, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 880;
    let width = 570;
    height = (windowHeight * 90) / 100;
    let marginTop = Math.max(0, (windowHeight - height) / 2);
    let divHeight = height - 150 + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px");
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", "29px");
    $("#divVehicle").css("height", divHeight);
  }


  saveVehicleReason() {
    if (this.unAssignedVehicle != null) {
      for (let i = 0; i < this.unAssignedVehicle.length; i++) {
        let vehicle = this.unAssignedVehicle[i]["name"];
        let userId = this.unAssignedVehicle[i]["entryId"];
        let reason = $(this.txtVehicle + i).val();
        let chkId = "chk" + i;
        let element = <HTMLInputElement>document.getElementById(chkId);
        let updatedBy = this.userId;
        if (element.checked == false) {
          reason = null;
          userId = null;
          updatedBy = null;
        }

        let dbPath = "VehicleNotAssignedReasons/" + vehicle + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
        this.db.object(dbPath).update({ reason: reason, userId: userId, updatedBy: updatedBy, });
      }
      this.commonService.setAlertMessage("success", "Vehicle Not Assigned Reason Added Successfully !!!");
    }
  }

  closeMapModelVehicle() {
    this.modalService.dismissAll();
  }

  getDate(days: any) {
    let displayDate = new Date(new Date(this.todayDate).getTime() - Number(days) * 1000 * 60 * 60 * 24).toDateString().slice(4, 20);
    let month = displayDate.split(" ")[0];
    let day = displayDate.split(" ")[1];
    let year = displayDate.split(" ")[2];
    return day + ", " + month + " " + year;
  }

  getFormattedDate(days: any) {
    let date = new Date(new Date(this.toDayDate).getTime() - Number(days) * 1000 * 60 * 60 * 24);
    let day = new Date(date).getDate().toString();
    let month = (new Date(date).getMonth() + 1).toString();
    let year = new Date(date).getFullYear().toString();
    if (day.length == 1) {
      day = "0" + day;
    }
    if (month.length == 1) {
      month = "0" + month;
    }
    return year + "-" + month + "-" + day;
  }

  initGrpahProperties() {
    this.chartColor = "#ececec";
    this.lineBigDashboardChartType = "line";
    this.canvas = document.getElementById("bigDashboardChart");
    if (this.canvas != null) {
      this.ctx = this.canvas.getContext("2d");
      this.gradientStroke = this.ctx.createLinearGradient(500, 0, 100, 0);
      this.gradientStroke.addColorStop(0, "#80b6f4");
      this.gradientStroke.addColorStop(1, this.chartColor);
      this.gradientFill = this.ctx.createLinearGradient(0, 200, 0, 50);
      this.gradientFill.addColorStop(0, "rgba(128, 182, 244, 0)");
      this.gradientFill.addColorStop(1, "rgba(255, 255, 255, 0.24)");

      this.lineBigDashboardChartColors = [
        {
          backgroundColor: this.gradientFill,
          borderColor: this.chartColor,
          pointBorderColor: this.chartColor,
          pointBackgroundColor: "#fff",
          pointHoverBackgroundColor: "#2c2c2c",
          pointHoverBorderColor: this.chartColor,
        },
      ];
    }
  }

  checkTodayWorkStatus() {
    if (this.hideSpeedGraph == false) {
      this.initTimeDistance();
      this.drawWorkProgress();
    }
    this.wardLineStatus = [];
    let wardLocalStorage = JSON.parse(localStorage.getItem("wardLineStorage"));
    if (wardLocalStorage != null) {
      let wardDetails = wardLocalStorage.find((item) => item.ward == this.selectedZone);
      if (wardDetails != undefined) {
        this.wardLineStatus = this.getActualLineStatus(wardDetails.data);
        this.workerDetails.lastUpdateTime = wardDetails.time;
        this.getAllLinesFromJson();
        if (this.hideSpeedGraph == false) {
          this.getGrpahDataTodayAndLastFiveDays(15);
        }
      } else {
        this.getWardLineStatus();
      }
    } else {
      this.getWardLineStatus();
    }
  }

  getWardLineStatus() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWardLineStatus");
    let dbPath = "WasteCollectionInfo/" + this.selectedZone + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/LineStatus";
    let wardLineData = this.db.object(dbPath).valueChanges().subscribe((data) => {
      this.instancesList.push({ instances: wardLineData });
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardLineStatus", data);
      }
      this.graphHeaderData.date = this.getDate(0);
      this.graphHeaderData.workprogress = "0";
      this.wardLineStatus = this.getActualLineStatus(data);
      let time = new Date().toTimeString().split(" ")[0].split(":")[0] + ":" + new Date().toTimeString().split(" ")[0].split(":")[1];
      let wardLocalStorage = JSON.parse(localStorage.getItem("wardLineStorage"));
      if (wardLocalStorage != null) {
        let wardDetails = wardLocalStorage.find((item) => item.ward == this.selectedZone);
        if (wardDetails != undefined) {
          wardDetails.time = time;
          wardDetails.data = data;
          this.workerDetails.lastUpdateTime = wardDetails.time;
        } else {
          wardLocalStorage.push({ ward: this.selectedZone, time: time, data: data, });
          this.workerDetails.lastUpdateTime = time;
        }
      } else {
        wardLocalStorage = [];
        wardLocalStorage.push({ ward: this.selectedZone, time: time, data: data, });
        this.workerDetails.lastUpdateTime = time;
      }
      localStorage.setItem("wardLineStorage", JSON.stringify(wardLocalStorage));
      if (this.hideSpeedGraph == false) {
        this.initTimeDistance();
        this.drawWorkProgress();
        this.getGrpahDataTodayAndLastFiveDays(15);
      }
      this.getAllLinesFromJson();
      wardLineData.unsubscribe();
    });
  }

  initTimeDistance() {
    this.temptime = [];
    this.tempdistance = [];
    this.time = [];
    this.distance = [];
  }

  getGrpahDataTodayAndLastFiveDays(interval: any) {
    this.graphData = [];
    if (this.wardLineStatus != null) {
      var keyArray = Object.keys(this.wardLineStatus);
      if (keyArray.length > 0) {
        for (let i = 0; i < keyArray.length; i++) {
          if (keyArray[i] != null) {
            if (this.wardLineStatus[keyArray[i]] != null) {
              let startTime = this.wardLineStatus[keyArray[i]]["start-time"];
              let endTime = this.wardLineStatus[keyArray[i]]["end-time"];
              let lineDistance = this.wardLineStatus[keyArray[i]]["line-distance"];
              this.graphData.push({ startTime: startTime, endTime: endTime, lineDistance: lineDistance, });
            }
          }
        }
      }
    }
    if (this.hideSpeedGraph == false) {
      if (this.graphData.length > 0) {
        this.days = 1;
        this.endInterval = 0;
        this.maxDistance = [];
        setTimeout(() => {

          this.initTimeDistance();
          this.drawWorkProgress();
          this.getData(interval, this.time, this.distance, this.toDayDate);
        }, 2000);
      } else {
        setTimeout(() => {
          this.initTimeDistance();
          this.drawWorkProgress();
          this.getDataNull(15, this.time, this.distance, this.toDayDate);
        }, 2000);
      }
    }
  }

  drawWorkProgress() {
    this.lineBigDashboardChartData = [
      {
        pointRadius: 5,
        fill: true,
        borderWidth: 1,
        data: this.distance,
      },
    ];
    this.lineBigDashboardChartLabels = this.time;
  }

  getDataNull(interval: any, timeCollection: any[], distanceCollection: any[], date: any) {
    this.maxDistance = [];
    let intervalInMinutes = interval;
    let timePeriod = 100 / (60 / intervalInMinutes) / 100;

    let distanceCovered = 0;
    let timeInterval = 0;

    this.time.push(timeInterval + " ~0");
    this.distance.push(distanceCovered);

    let intervalStart = this.workerDetails.startTime;

    this.time.push(timeInterval + " ~0");
    this.distance.push(distanceCovered + 0.05);
    this.maxDistance.push(Math.max.apply(null, this.distance));
    this.setStepSizeandMaxValue(Math.max.apply(null, this.maxDistance));
    this.graphOptions();
  }
  getData(interval: any, timeCollection: any[], distanceCollection: any[], date: any) {
    this.maxDistance = [];
    let lineCompleted = 0;
    if (this.graphData.length > 0) {
      this.graphData = this.commonService.transformNumeric(this.graphData, "startTime");
      let intervalInMinutes = interval;
      let timePeriod = 100 / (60 / intervalInMinutes) / 100;
      let distanceCovered = 0;
      let timeInterval = 0;

      this.time.push(timeInterval + " ~0");
      this.distance.push(distanceCovered);

      let intervalStart = this.graphData[0]["startTime"];
      let endTime = this.graphData[0]["endTime"];

      if (intervalStart > endTime) {
        intervalStart = endTime;
      }

      let intervalEnd = new Date(new Date(this.getFormattedDate(0) + " " + intervalStart).getTime() + intervalInMinutes * 60000);

      for (let index = 0; index < this.graphData.length; index++) {
        let lineDistance = this.graphData[index]["lineDistance"];

        let lineEndTime = new Date(this.getFormattedDate(0) + " " + this.graphData[index]["endTime"]);

        if (this.graphData[index]["endTime"] == undefined) {
          break;
        }

        if (timeInterval > this.endInterval) {
          break;
        }

        if (lineDistance == undefined) {
          lineDistance = 0;
        }

        if (lineEndTime < intervalEnd) {
          distanceCovered += Number(lineDistance);
        } else {
          timeInterval = timeInterval + timePeriod;

          this.time.push(timeInterval + " ~ " + index);
          this.distance.push(distanceCovered);

          if (index > 0) {
            index--;
            if (distanceCovered == 0) {
              intervalEnd = new Date(intervalEnd.getTime() + intervalInMinutes * 60000);
            } else {
              intervalEnd = new Date(intervalEnd.getTime() + intervalInMinutes * 60000);
            }
          } else {
            index--;
            if (distanceCovered == 0) {
              intervalEnd = new Date(intervalEnd.getTime() + intervalInMinutes * 60000);
            }
          }
          distanceCovered = 0;
        }

        lineCompleted = index;

        if (this.days == 1) {
          this.endInterval = timeInterval;
        }
      }

      if (distanceCovered > 0) {
        this.time.push(timeInterval + timePeriod + " ~ " + lineCompleted);
        this.distance.push(distanceCovered);
      }

      this.maxDistance.push(Math.max.apply(null, this.distance));

      let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
      if (zoneDetails != undefined) {
        if (this.days == 2) {
          this.graphHeaderData.workprogress = ((Number(lineCompleted) / Number(zoneDetails.totalLines)) * 100).toFixed(2).toString();
        }
      }
    }

    this.days = Number(this.days) + 1;
    this.setStepSizeandMaxValue(Math.max.apply(null, this.maxDistance));
    this.graphOptions();
  }

  setStepSizeandMaxValue(value: any) {
    this.stepSize = Math.ceil(Number(value) / 5 / 100) * 100;
    this.graphMaxValue = Number(this.stepSize) * 5;
  }

  graphOptions() {
    this.lineBigDashboardChartOptions = {
      layout: {
        padding: {
          left: 15,
          right: 30,
          top: 15,
          bottom: 10,
        },
      },
      maintainAspectRatio: false,
      tooltips: {
        backgroundColor: "#fff",
        titleFontColor: "#333",
        bodyFontColor: "#666",
        bodySpacing: 4,
        xPadding: 12,
        mode: "nearest",
        intersect: 0,
        position: "nearest",
        title: "wow",
        callbacks: {
          title: function () { },
          label: function (tooltipItem, data) {
            return (
              +Number(tooltipItem.yLabel) +
              " meter covered" +
              " & Line Completed :" +
              data.labels[tooltipItem.index].split("~")[1]
            );
          },
        },
      },
      legend: {
        position: "bottom",
        fillStyle: "#FFF",
        display: false,
      },
      scales: {
        yAxes: [
          {
            ticks: {
              fontColor: "rgba(255,255,255,0.4)",
              fontStyle: "bold",
              beginAtZero: true,
              maxTicksLimit: 50,
              padding: 10,
              stepSize: this.stepSize,
              max: this.graphMaxValue,
            },
            gridLines: {
              drawTicks: true,
              drawBorder: false,
              display: true,
              color: "rgba(255,255,255,0.1)",
              zeroLineColor: "transparent",
            },
          },
        ],
        xAxes: [
          {
            gridLines: {
              zeroLineColor: "transparent",
              display: false,
            },
            ticks: {
              padding: 10,
              fontColor: "rgba(255,255,255,0.4)",
              fontStyle: "bold",
              callback: function (value) {
                return value.toString().split("~")[0];
              },
            },
          },
        ],
      },
    };
  }


  // Google Map

  setMap() {
    let mapProp = this.commonService.initMapPropertiesRealTime();
    this.map = new google.maps.Map(this.gmap.nativeElement, mapProp);
  }

  setMapDefault() {
    let mapProp = this.commonService.initMapPropertiesDefault();
    this.map = new google.maps.Map(this.gmap.nativeElement, mapProp);
  }

  setWardBoundary() {
    this.commonService.getWardBoundary(this.selectedZone, this.zoneKML, 2).then((data: any) => {
      if (this.zoneKML != undefined) {
        this.zoneKML[0]["line"].setMap(null);
      }
      this.zoneKML = data;
      this.zoneKML[0]["line"].setMap(this.map);
      const bounds = new google.maps.LatLngBounds();
      for (let i = 0; i < this.zoneKML[0]["latLng"].length; i++) {
        bounds.extend({ lat: Number(this.zoneKML[0]["latLng"][i]["lat"]), lng: Number(this.zoneKML[0]["latLng"][i]["lng"]) });
      }
      this.map.fitBounds(bounds);
    });
  }

  showVehicleMovement() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "showVehicleMovement");
    let dbPath = "CurrentLocationInfo/" + this.selectedZone + "/latLng";
    this.vehicleLocationInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      if (data != undefined) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "showVehicleMovement", data);
        dbPath = "RealTimeDetails/WardDetails/" + this.selectedZone + "/activityStatus";
        let statusInstance = this.db.object(dbPath).valueChanges().subscribe((statusData) => {
          statusInstance.unsubscribe();
          if (statusData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "showVehicleMovement", statusData);
          }
          let statusId = statusData.toString();
          let vehicleIcon;
          if (this.workerDetails.vehicleNo.includes("TRACTOR")) {
            vehicleIcon = "../assets/img/active-tractormdpi.png";
            if (statusId == "completed") {
              vehicleIcon = "../assets/img/disabled-tractormdpi.png";
            } else if (statusId == "stopped") {
              vehicleIcon = "../assets/img/stop-tractormdpi.png";
            }
          } else {
            vehicleIcon = "../assets/img/tipper-green.png";
            if (statusId == "completed") {
              vehicleIcon = "../assets/img/tipper-gray.png";
            } else if (statusId == "stopped") {
              vehicleIcon = "../assets/img/tipper-red.png";
            }
          }
          let location = data.toString().split(",");
          this.marker.setMap(null);
          this.marker = new google.maps.Marker({
            position: {
              lat: Number(location[0]),
              lng: Number(location[1]),
            },
            map: this.map,
            icon: vehicleIcon,
          });
        });
      }
      this.vehicleLocationInstance.unsubscribe();
    });
  }

  getAllLinesFromJson() {
    this.setWardBoundary();
    if (this.wardLines != undefined) {
      this.wardLines.unsubscribe();
    }
    this.clearAllOnMap();
    this.commonService.getWardLine(this.selectedZone, this.toDayDate).then((data: any) => {
      this.clearAllOnMap();
      let wardLines = JSON.parse(data);
      let keyArray = Object.keys(wardLines);
      this.workerDetails.totalLines = wardLines["totalLines"];
      let zoneDetails = this.zoneList.find((item) => item.zoneNo == this.selectedZone);
      if (zoneDetails != undefined) {
        zoneDetails.totalLines = this.workerDetails.totalLines;
      }
      if (this.showWardEndTime == true) {
        this.getWardEndTime();
      }
      var linePath = [];
      for (let i = 0; i < keyArray.length - 3; i++) {

        let lineNo = Number(keyArray[i]);
        try {
          let points = wardLines[lineNo]["points"];
          var latLng = [];
          for (let j = 0; j < points.length; j++) {
            latLng.push({ lat: points[j][0], lng: points[j][1] });
          }
          linePath.push({ lineNo: i, latlng: latLng, color: "#87CEFA" });
        }
        catch { }
      }
      this.allLines = linePath;
      this.plotLinesOnMap();
    });
  }

  getWardEndTime() {
    this.workerDetails.wardEndTime = "---";
    let lastLineCompletedInstance = this.db.object("WasteCollectionInfo/LastLineCompleted/" + this.selectedZone).valueChanges().subscribe(data => {
      lastLineCompletedInstance.unsubscribe();
      let lastLineCompleted = this.workerDetails.totalLines;
      if (data != null) {
        if (data.toString() != "0") {
          lastLineCompleted = data.toString();
        }
      }
      if (this.workerDetails.endTime != "---") {
        let dbPath = "WasteCollectionInfo/" + this.selectedZone + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/LineStatus/" + lastLineCompleted + "/end-time";
        let endTimeInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
          endTimeInstance.unsubscribe();
          if (data != null) {
            let wardEndTime = data.toString().split(":")[0] + ":" + data.toString().split(":")[1];
            this.workerDetails.wardEndTime = this.commonService.tConvert(wardEndTime);
          }

        });

      }
    });
  }

  plotLinesOnMap() {
    if (this.allLines.length > 0) {
      let latLngArray = [];
      latLngArray = this.allLines[0]["latlng"];
      let lat = latLngArray[0]["lat"];
      let lng = latLngArray[0]["lng"];
      let startIcon = "../assets/img/start-point.svg";
      let contentString = "Ward Start";
      let scaledHeight = 25;
      let scaledWidth = 31;
      let point1 = 0;
      let point2 = 0;

      this.setMarker(0, lat, lng, startIcon, "", contentString, this.map, scaledHeight, scaledWidth, point1, point2, false, "map");

      latLngArray = this.allLines[this.allLines.length - 1]["latlng"];
      lat = latLngArray[latLngArray.length - 1]["lat"];
      lng = latLngArray[latLngArray.length - 1]["lng"];
      startIcon = "../assets/img/end-point.svg";
      contentString = "Ward End";
      this.setMarker(0, lat, lng, startIcon, "", contentString, this.map, scaledHeight, scaledWidth, point1, point2, false, "map");
    }

    for (let index = 0; index < this.allLines.length; index++) {
      let lineNo = index + 1;
      let status = null;
      if (this.wardLineStatus != null) {
        if (this.wardLineStatus[lineNo] != null)
          status = this.wardLineStatus[lineNo]["Status"];
      }
      let latlng = this.allLines[index]["latlng"];
      let line = new google.maps.Polyline({
        path: latlng,
        strokeColor: this.commonService.getLineColor(status),
        strokeWeight: 2,
      });

      this.polylines[index] = line;
      this.polylines[index].setMap(this.map);
    }
    this.showVehicleMovement();
  }

  setMarker(i: any, lat: any, lng: any, markerURL: any, markerLabel: any, contentString: any, map: any, scaledHeight: any, scaledWidth: any, point1: any, point2: any, isAnimation: any, type: any) {
    let marker = new google.maps.Marker({
      position: { lat: Number(lat), lng: Number(lng) },
      map: map,
      label: {
        text: " " + markerLabel + " ",
        color: "white",
        fontSize: "12px",
        fontWeight: "bold",
      },
      icon: {
        url: markerURL,
        fillOpacity: 1,
        strokeWeight: 0,
        scaledSize: new google.maps.Size(scaledHeight, scaledWidth),
        origin: new google.maps.Point(0, 0),
        labelOrigin: new google.maps.Point(point1, point2),
      },
    });

    let infowindowEnd = new google.maps.InfoWindow({
      content: contentString,
    });

    marker.addListener("click", function () {
      infowindowEnd.open(map, marker);
    });

    if (type == "halt") {
      this.haltMarkerList.push({ marker });
    }
    if (type == "haltShow") {
      this.haltMarkerList[i]["marker"] = marker;
    }
    if (isAnimation == true) {
      marker.setAnimation(google.maps.Animation.BOUNCE);
    }
    this.allMarkers.push({ marker });
  }

  getpeopleAtWork() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getpeopleAtWork");
    let dbPath = "DailyWorkDetail/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    let dutyInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      this.instancesList.push({ instances: dutyInstance });
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getpeopleAtWork", data);
        let counts = 0;
        let keyArray = Object.keys(data);
        for (let i = 0; i < keyArray.length; i++) {
          let empId = keyArray[i];

          for (let j = 1; j < 10; j++) {
            let taskData = data[empId]["task" + j];
            if (taskData == undefined) { break; };
            let isOn = true;
            let task = taskData["in-out"];
            let inOutList = Object.values(task);
            for (let k = inOutList.length - 1; k >= 0; k--) {
              if (inOutList[k] == "Out") {
                isOn = false;
                k == -1;
              }
            }
            if (isOn == true) {
              counts++;
            }
          }
        }
        this.workerDetails.peopleAtWork = counts.toString();
      }
    });
  }

  getGarageWorkDutyOn() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getGarageWorkDutyOn");
    this.garageDutyList = [];
    let dbPath = "DailyWorkDetail/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate;
    let garageInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      garageInstance.unsubscribe();
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getGarageWorkDutyOn", data);
        let keyArray = Object.keys(data);
        if (keyArray.length > 0) {
          for (let i = 0; i < keyArray.length; i++) {
            let empId = keyArray[i];
            for (let j = 1; j <= 5; j++) {
              if (data[empId]["task" + j] != null) {
                if (data[empId]["task" + j]["task"] == "GarageWork") {
                  let dutyOnTime = "";
                  let dutyOffTime = "";
                  if (Object.keys(data[empId]["task" + j + ""]["in-out"])[0] != null) {
                    dutyOnTime = this.commonService.tConvert(
                      Object.keys(data[empId]["task" + j + ""]["in-out"])[0]
                    );
                    let removeSecond = dutyOnTime.split(" ");
                    dutyOnTime = removeSecond[0].slice(0, -3) + " " + removeSecond[1];
                  }
                  if (Object.keys(data[empId]["task" + j + ""]["in-out"])[1] != null) {
                    dutyOffTime = this.commonService.tConvert(Object.keys(data[empId]["task" + j + ""]["in-out"])[1]);
                    let removeSecond = dutyOffTime.split(" ");
                    dutyOffTime = removeSecond[0].slice(0, -3) + " " + removeSecond[1];
                  }
                  if (this.garageDutyList.length == 0) {
                    this.workerDetails.garageWorkDutyCount = "1";
                    this.garageDutyList.push({ empId: empId, name: "", dutyOnTime: dutyOnTime, dutyOffTime: dutyOffTime, mobile: "", designation: "", });
                  } else {
                    let empDetails = this.garageDutyList.find((item) => item.empId == empId);
                    if (empDetails != undefined) {
                      empDetails.dutyOnTime = empDetails.dutyOnTime + " <br/> " + dutyOnTime;
                      empDetails.dutyOffTime = empDetails.dutyOffTime + " <br/> " + dutyOffTime;
                    } else {
                      this.workerDetails.garageWorkDutyCount = (Number(this.workerDetails.garageWorkDutyCount) + 1).toString();
                      this.garageDutyList.push({ empId: empId, name: "", dutyOnTime: dutyOnTime, dutyOffTime: dutyOffTime, mobile: "", designation: "", });
                    }
                  }
                  this.commonService.getEmplyeeDetailByEmployeeId(empId).then((employee) => {
                    let empDetails = this.garageDutyList.find((item) => item.empId == empId);
                    if (empDetails != undefined) {
                      empDetails.name = employee["name"];
                      empDetails.mobile = employee["mobile"];
                      if (employee["designation"] == "Transportation Executive") {
                        empDetails.designation = "driver";
                      } else if (employee["designation"].toString().trim() == "Service Executive") {
                        empDetails.designation = "helper";
                      }
                    }
                  });
                }
              }
            }
          }
          for (let i = 0; i < this.garageDutyList.length; i++) {
            if (this.garageDutyList[i]["dutyOffTime"] == "") {
              this.workerDetails.garageWorkActiveDutyCount = (Number(this.workerDetails.garageWorkActiveDutyCount) + 1).toString();
            }
          }
        }
      }
    });
  }

  openMapModelGarage(content: any) {
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 880;
    let width = 570;
    height = (windowHeight * 90) / 100;
    let divHeight = height - 90 + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px");
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", "29px");
    $("#divVehicle").css("height", divHeight);
  }

  openAvgLineSpeed(content: any) {
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 880;
    let width = 570;
    height = (windowHeight * 90) / 100;
    let divHeight = height - 90 + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px");
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", "29px");
    $("#divVehicle").css("height", divHeight);
    this.getAvgSpeedOfLines();
  }



  getAvgSpeedOfLines() {
    this.avgLineSpeedList = [];
    for (let i = 1; i <= Number(this.workerDetails.totalLines); i++) {
      this.avgLineSpeedList.push({ lineNo: i, avgSpeed: "0" });
    }
    let dbPath = "WasteCollectionInfo/" + this.selectedZone + "/" + this.currentYear + "/" + this.currentMonthName + "/" + this.toDayDate + "/LineStatus";
    let lineInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      lineInstance.unsubscribe();
      if (data != null) {
        let keyArray = Object.keys(data);
        for (let i = 0; i < keyArray.length; i++) {
          let lineNo = keyArray[i];
          if (data[lineNo]["start-time"] != null && data[lineNo]["end-time"] != null && data[lineNo]["line-distance"] != null) {
            let lineDistance = Number(data[lineNo]["line-distance"]);

            let dat1 = new Date(this.toDayDate + " " + data[lineNo]["start-time"]);
            let dat2 = new Date(this.toDayDate + " " + data[lineNo]["end-time"]);
            let totalMinutes = this.commonService.timeDifferenceMin(dat2, dat1);
            let avgSpeed = 0;
            if (totalMinutes > 0) {
              avgSpeed = (lineDistance / 1000) / (totalMinutes / 60);
            }
            let detail = this.avgLineSpeedList.find(item => item.lineNo == lineNo);
            if (detail != undefined) {
              detail.avgSpeed = avgSpeed.toFixed(3) + " Km/hr";
            }
          }
        }
      }
    });
  }

  getSeconds(time: any) {
    const [h, m, s] = time.split(":").map(Number);
    return h * 3600 + m * 60 + s;
  }

  ngOnDestroy() {
    if (this.instancesList.length > 0) {
      for (let i = 0; i < this.instancesList.length; i++) {
        this.instancesList[i]["instances"].unsubscribe();
      }
    }
  }
}

export class WorkderDetails {
  vehicleNo: string;
  vehicleRegNo:string;
  driverName: string;
  driverMobile: string;
  driverImageUrl: string;
  helperName: string;
  helperMobile: string;
  helperImageUrl: string;
  wardNo: string;
  wardName: string;
  startTime: string;
  endTime: string;
  haltTime: string;
  currentHaltTime: string;
  totalTime: string;
  wardTime: string;
  totalKM: string;
  wardKM: string;
  speed: string;
  totalWard: string;
  completedWard: string;
  activeWard: string;
  inActiveWard: string;
  stopWard: string;
  totalLines: string;
  completedLines: string;
  skippedLines: string;
  applicationStatus: string;
  lastUpdateTime: string;
  wardReachTime: string;
  currentLine: string;
  vehicleCurrentLocation: string;
  tripCount: string;
  totalUnAssignedVehicle: string;
  peopleAtWork: string;
  garageWorkDutyCount: string;
  garageWorkActiveDutyCount: string;
  wardEndTime: string;
  avgSpeed: string;
  wardKMInMeter: string;
  wardTimeInMinutes: string;
  totalCards: string;
  scanedCard: string;
  scanCardPercentage: string;
  commercialCards: string;
  residencialCards: string;
}

export class graphHeaders {
  date: string;
  workprogress: string;
}
