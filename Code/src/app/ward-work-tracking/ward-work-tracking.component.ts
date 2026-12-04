/// <reference types="@types/googlemaps" />
import { Component, ViewChild } from "@angular/core";
//services
import { CommonService } from "../services/common/common.service";
import { FirebaseService } from "../firebase.service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { HttpClient } from "@angular/common/http";
import { ActivatedRoute } from "@angular/router";
import { BackEndServiceUsesHistoryService } from '../services/common/back-end-service-uses-history.service';
import { DataUsageService, UsageSession } from '../services/common/data-usage.service';

@Component({
  selector: 'app-ward-work-tracking',
  templateUrl: './ward-work-tracking.component.html',
  styleUrls: ['./ward-work-tracking.component.scss']
})
export class WardWorkTrackingComponent {
  @ViewChild("gmap", null) gmap: any;
  public map: google.maps.Map;
  constructor(public fs: FirebaseService, private besuh: BackEndServiceUsesHistoryService, private actRoute: ActivatedRoute, private commonService: CommonService, private modalService: NgbModal, public httpService: HttpClient, private dataUsage: DataUsageService) { }
  usage: UsageSession;
  db: any;
  public selectedZone: any;
  zoneList: any[];
  selectedYear: any;
  selectedMonthName: any;
  wardBoundary: any;
  toDayDate: any;
  selectedDate: any;
  cityName: any;
  lines: any[] = [];
  lineSummaryList: any[];
  polylines = [];
  wardLineNoMarker: any[] = [];
  dustbinMarkerList: any[] = [];
  houseMarkerList: any[] = [];
  lineStartEndMarkerList: any[] = [];
  instancesList: any[] = [];
  dustbinList: any[] = [];
  zoneLineList: any[] = [];
  parshadList: any[] = [];
  cardNotScanedList: any[] = [];
  skipLineList: any[] = [];
  lineWeightageList: any[] = [];
  wardForWeightageList: any[] = [];
  nearByWardsList: any[] = [];
  nearByWardsPolygon: any[] = [];
  strokeWeight: any = 3;
  parhadhouseMarker: any;
  wardStartMarker: any;
  wardEndMarker: any;
  vehicleMarker: any;
  firebaseStoragePath: any;
  skipLineMarker: any;
  routePolyline: any;
  invisibleImageUrl = "../assets/img/invisible-location.svg";
  parshadMarkerImageUrl = "../assets/img/sweet-home.png";
  defaultRectangularDustbinUrl = "../assets/img/dark gray without tick rectangle.png";
  defaultCircularDustbinUrl = "../assets/img/dustbin-circular-grey.png";
  defaultRectangularAssignedDustbinUrl = "../../assets/img/blue without tick rectangle.png";
  defaultCircularAssignedDustbinUrl = "../../assets/img/dustbin-circular-blue.png";
  defaultRectangularPickedDustbinUrl = "../assets/img/Green-Rectangle-dustbin.png";
  defaultCircularPickedDustbinUrl = "../assets/img/dustbin-circular-green.png";
  vehicleRunningTipperUrl = "../assets/img/tipper-green.png";
  vehicleCompletedTipperUrl = "../assets/img/tipper-gray.png";
  vehicleStopedTipperUrl = "../assets/img/tipper-red.png";
  vehicleRunningTractorUrl = "../assets/img/active-tractormdpi.png";
  vehicleCompletedTractorUrl = "../assets/img/disabled-tractormdpi.png";
  vehicleStopedTractorUrl = "../assets/img/stop-tractormdpi.png";
  skippedMarkerUrl = "../../../assets/img/red.svg";
  scanHouseUrl = "../assets/img/green-home.png";
  notScanHouseUrl = "../assets/img/red-home.png";
  wardStartUrl = "../assets/img/go-image.png";
  wardEndUrl = "../assets/img/end-image.png";
  txtDate = "#txtDate";
  divLoader = "#divLoader";
  divSetting = "#divSetting";
  divParshadDetail = "#divParshadDetail";
  divWorkDetail = "#divWorkDetail";
  divWorkerDetail = "#divWorkerDetail";
  chkIsWorkerDetail = "chkIsWorkerDetail";
  chkIsWorkDetail = "chkIsWorkDetail";
  chkIsShowLineNo = "chkIsShowLineNo";
  chkIsShowAllDustbin = "chkIsShowAllDustbin";
  chkIsShowHouse = "chkIsShowHouse";
  chkIsTrackRoute = "chkIsTrackRoute";
  chkIsNearByWard = "chkIsNearByWard";
  isParshadShow: any;
  divDustbinDetail = "#divDustbinDetail";
  divTotalHouse = "#divTotalHouse";
  divNotSacnned = "#divNotSacnned";
  divScannedHouses = "#divScannedHouses";
  chkIsTimerEnable = "chkIsTimerEnable";
  divNearByWard = "#divNearByWard";
  serviceName = "ward-work-tracking";
  wardLinesDataObj: any;
  isShowAllHouse = false;
  isShowHouses: any;
  public isShowLineDetail: any;
  progressData: progressDetail = {
    totalLines: 0,
    completedLines: 0,
    skippedLines: 0,
    wardLength: "0",
    coveredLength: "0",
    driverName: "---",
    driverMobile: "",
    helperName: "---",
    helperMobile: "",
    secondHelperName: "",
    parshadName: "",
    parshadMobile: "",
    totalDustbin: 0,
    circularDustbin: 0,
    rectangularDustbin: 0,
    totalHouses: 0,
    cardNotScanedImages: 0,
    scanedHouses: 0,
    totalTimer: 0
  };

  ngOnInit() {
    this.usage = this.dataUsage.startPage("ward-work-tracking");
    this.cityName = localStorage.getItem("cityName");
    this.db = this.fs.getDatabaseByCity(this.cityName);
    this.commonService.savePageLoadHistory("Monitoring", "Ward-Work-Tracking", localStorage.getItem("userID"));
    this.setDefault();
  }

  setDefault() {
    this.isShowHouses = true;
    this.firebaseStoragePath = this.commonService.fireStoragePath;
    if (this.cityName == "reengus" || this.cityName == "shahpura" || this.cityName == "niwai" || this.cityName == "jaipur-malviyanagar" || this.cityName == "jaipur-murlipura") {
      $(this.divParshadDetail).hide();
      this.isParshadShow = false;
    }
    else {
      this.getParshadList();
      this.isParshadShow = true;
    }

    if (this.cityName == "hisar" && localStorage.getItem("userType") == 'External User') {
      this.isShowHouses = false;
    }

    this.toDayDate = this.commonService.setTodayDate();
    this.selectedDate = this.toDayDate;
    $(this.txtDate).val(this.selectedDate);
    this.getSelectedYearMonth();
    this.setHeight();
    this.setDefaultMap();
    this.getWardForLineWeitage();
  }



  getNearByWards() {
    this.nearByWardsList = [];
    for (let i = 0; i < this.nearByWardsPolygon.length; i++) {
      this.nearByWardsPolygon[i].polygon.setMap(null);
    }
    this.nearByWardsPolygon = [];
    const path = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FNearByWards%2FNearByWards.json?alt=media";
    const rec = this.usage.recorder("getNearByWards", "storage");
    let nearByWardsInstance = this.httpService.get(path).subscribe(data => {
      rec(data);
      nearByWardsInstance.unsubscribe();
      if (this.selectedZone == "0") {
        // $("#btnNearBy").html("Show Near By Wards");
        this.commonService.setAlertMessage("error", "Please select zone !!!");
        return;
      }
      if (data != undefined) {
        let jsonKeyArray = Object.keys(data);
        let detail = jsonKeyArray.find(item => item == this.selectedZone)
        if (detail != undefined) {
          this.nearByWardsList = data[detail];
          // setTimeout(() => {
          for (let i = 0; i < this.nearByWardsList.length; i++) {
            let color = this.getColor(i);
            $("#tr" + i).css("color", color);
          }
          // }, 0);
        }
        else {
          this.commonService.setAlertMessage("error", "No Near By Zone Data Found !!!");
          // $("#btnNearBy").html("Show Near By Wards");
        }
      }
    }, error => {
      this.commonService.setAlertMessage("error", "No Near By Wards Data Found !!!");
      // $("#btnNearBy").html("Show Near By Wards");
    });
  }


  getColor(index: number) {
    // var randomColor = Math.floor(Math.random()*16777215).toString(16);
    // return "#"+randomColor;
    switch (index) {
      case 0:
        return "#7400FF";
      case 1:
        return "#6A2D42";
      case 2:
        return "#8AF123";
      case 3:
        return "#23F1EE";
      case 4:
        return "#6A0976";
      case 5:
        return "#EF0C46";
      case 6:
        return "#0651A4";
      case 7:
        return "#6E7B32";
      case 8:
        return "#F7C600";
      case 9:
        return "#6DD8F5";
      case 10:
        return "#F14723";
    }
  }

  showHideNearByWard() {
    localStorage.setItem("wardWorkTrackingNearByWardShow", (<HTMLInputElement>document.getElementById("chkIsNearByWard")).checked.toString());
    for (let i = 0; i < this.nearByWardsPolygon.length; i++) {
      this.nearByWardsPolygon[i].polygon.setMap(null);
    }
    this.nearByWardsPolygon = [];
    for (let i = 0; i < this.nearByWardsList.length; i++) {
      (<HTMLInputElement>document.getElementById("checkBox" + i)).checked = false;
    }
    if ((<HTMLInputElement>document.getElementById(this.chkIsNearByWard)).checked == false) {
      $(this.divNearByWard).hide();
    }
    else {
      $(this.divNearByWard).show();
    }
    this.setDetailShowHideSetting();
    this.hideSetting();
  }


  showNearByWards(index: any, zone: any) {
    if (this.nearByWardsList.length != 0) {
      let element = <HTMLInputElement>document.getElementById("checkBox" + index);
      if (element.checked == true) {
        let zoneKML: any;
        const rec = this.usage.recorder("showNearByWards_getWardBoundary", "assets");
        this.commonService.getWardBoundary(zone, zoneKML, 4).then((data: any) => {
          rec(null); // map objects, not raw data: records timing only
          zoneKML = data;
          let aa = [];
          for (let i = 0; i < zoneKML[0]["latLng"].length; i++) {
            aa.push({ lat: Number(zoneKML[0]["latLng"][i]["lat"]), lng: Number(zoneKML[0]["latLng"][i]["lng"]) })
          }

          const polygon = new google.maps.Polygon({
            paths: aa,
            geodesic: true,
            strokeColor: this.getColor(index),
            strokeOpacity: 1.0,
            strokeWeight: 2,
          });
          polygon.setOptions({
            fillColor: polygon["strokeColor"],
            fillOpacity: 0.35
          });



          // element.style.accentColor=polygon["strokeColor"] ;
          $("#tr" + index).css("accentColor", polygon["strokeColor"]);



          this.nearByWardsPolygon.push({ polygon: polygon, zone: zone });
          let statusString = '<div style="width: 100px;background-color: white;float: left;">';
          statusString += '<div style="float: left;width: 100px;text-align:center;font-size:12px;"> ' + zone + '';
          statusString += '</div></div>';
          var infowindow = new google.maps.InfoWindow({
            content: statusString,
          });

          infowindow.open(this.map, polygon);
          polygon.setMap(this.map);

        });

      }
      else {
        let detail = this.nearByWardsPolygon.find(item => item.zone == zone);
        if (detail != undefined) {
          detail.polygon.setMap(null)
          this.nearByWardsPolygon = this.nearByWardsPolygon.filter(item => item != detail);
        }
      }
    }
  }


  getWardForLineWeitage() {
    const rec = this.usage.recorder("getWardForLineWeitage", "storage");
    this.commonService.getWardForLineWeitage().then((wardForWeightageList: any) => {
      rec(wardForWeightageList);
      this.wardForWeightageList = wardForWeightageList;
      this.getZones().then(() => {
        this.getLocalStorage();
        const id = this.actRoute.snapshot.paramMap.get("id");
        if (id != null) {
          if (id.includes("~")) {
            let zoneUrl = id.toString().split("~")[0] + "(" + id.toString().split("~")[1] + ")";
            this.selectedZone = zoneUrl;
          }
          else {
            this.selectedZone = id.trim();
          }
          this.getLineWeightage();
        } else {
          this.selectedZone = "0";
        }
      });
    });
  }

  setDetailShowHideSetting() {
    let isWorkerDetailShow = (<HTMLInputElement>document.getElementById(this.chkIsWorkerDetail)).checked;
    let isWorkDetailShow = (<HTMLInputElement>document.getElementById(this.chkIsWorkDetail)).checked;
    let isNearByWardDetailShow = (<HTMLInputElement>document.getElementById(this.chkIsNearByWard)).checked;

    if (isWorkerDetailShow == false && isWorkDetailShow == false && isNearByWardDetailShow == false) {
      $(this.divDustbinDetail).css("right", "15px");
    }
    else if (isWorkerDetailShow == true && isWorkDetailShow == true && isNearByWardDetailShow == true) {
      $(this.divWorkDetail).css("top", "270px");
      $(this.divNearByWard).css("top", "380px");
      $(this.divDustbinDetail).css("right", "305px");
    }
    else if (isWorkerDetailShow == false && isWorkDetailShow == true && isNearByWardDetailShow == true) {
      $(this.divWorkDetail).css("top", "80px");
      $(this.divNearByWard).css("top", "200px");
      $(this.divDustbinDetail).css("right", "305px");
    }
    else if (isWorkerDetailShow == true && isWorkDetailShow == false && isNearByWardDetailShow == true) {
      $(this.divNearByWard).css("top", "270px");
      $(this.divDustbinDetail).css("right", "305px");
    }
    else if (isWorkerDetailShow == false && isWorkDetailShow == false && isNearByWardDetailShow == true) {
      $(this.divNearByWard).css("top", "80px");
      $(this.divDustbinDetail).css("right", "305px");
    }
    else if (isWorkerDetailShow == false && isWorkDetailShow == true && isNearByWardDetailShow == false) {
      $(this.divWorkDetail).css("top", "80px");
      $(this.divDustbinDetail).css("right", "305px");
    }
    else if (isWorkerDetailShow == true && isWorkDetailShow == true && isNearByWardDetailShow == false) {
      $(this.divWorkDetail).css("top", "270px");
      $(this.divDustbinDetail).css("right", "305px");
    }
  }

  showHideWorkerDetail() {
    localStorage.setItem("wardWorkTrackingWorkerDetailShow", (<HTMLInputElement>document.getElementById("chkIsWorkerDetail")).checked.toString());
    if ((<HTMLInputElement>document.getElementById(this.chkIsWorkerDetail)).checked == false) {
      $(this.divWorkerDetail).hide();
    }
    else {
      $(this.divWorkerDetail).show();
    }
    this.setDetailShowHideSetting();
    this.hideSetting();
  }

  showHideWorkDetail() {
    localStorage.setItem("wardWorkTrackingWorkShow", (<HTMLInputElement>document.getElementById("chkIsWorkDetail")).checked.toString());
    if ((<HTMLInputElement>document.getElementById(this.chkIsWorkDetail)).checked == false) {
      $(this.divWorkDetail).hide();
    }
    else {
      $(this.divWorkDetail).show();
    }
    this.setDetailShowHideSetting();
    this.hideSetting();
  }

  getVehicleLocation(vehicle: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getVehicleLocation");
    let dbPath = "CurrentLocationInfo/" + this.selectedZone + "/latLng";
    const rec = this.usage.recorder("getVehicleLocation", "rtdb", "live");
    let vehicleLocationInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      rec(data);
      this.instancesList.push({ instances: vehicleLocationInstance });
      if (data != undefined) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getVehicleLocation", data);
        dbPath = "RealTimeDetails/WardDetails/" + this.selectedZone + "/activityStatus";
        const recStatus = this.usage.recorder("getVehicleLocation_activityStatus", "rtdb");
        let vehicleStatusInstance = this.db.object(dbPath).valueChanges().subscribe((vehicleStatusData) => {
          recStatus(vehicleStatusData);
          vehicleStatusInstance.unsubscribe();
          if (data != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getVehicleLocation", data);
            if (this.vehicleMarker != null) {
              this.vehicleMarker.setMap(null);
            }
            let location = data.toString().split(",");
            let lat = Number(location[0]);
            let lng = Number(location[1]);
            this.vehicleMarker = new google.maps.Marker({
              position: { lat: Number(lat), lng: Number(lng) },
              map: this.map,
              icon: this.getVehicleIcon(vehicleStatusData.toString(), vehicle)
            });
          }
        });
      }
    });
  }

  getVehicleIcon(vehicleStatus: any, vehicle: any) {
    let vehicleIcon = this.vehicleRunningTipperUrl;
    if (vehicle.includes("TRACTOR")) {
      vehicleIcon = this.vehicleRunningTractorUrl;
      if (vehicleStatus.toString() == "completed") {
        vehicleIcon = this.vehicleCompletedTractorUrl;
      } else if (vehicleStatus.toString() == "stopped") {
        vehicleIcon = this.vehicleStopedTractorUrl;
      }
    }
    else {
      if (vehicleStatus.toString() == "completed") {
        vehicleIcon = this.vehicleCompletedTipperUrl;
      } else if (vehicleStatus.toString() == "stopped") {
        vehicleIcon = this.vehicleStopedTipperUrl;
      }
    }
    return vehicleIcon;
  }

  showHouse() {
    if (this.wardLinesDataObj == null) {
      this.commonService.setAlertMessage("error", "Please select zone !!!");
      (<HTMLInputElement>document.getElementById(this.chkIsShowHouse)).checked = false;
      return;
    }
    if ((<HTMLInputElement>document.getElementById(this.chkIsShowHouse)).checked == true) {
      $(this.divTotalHouse).show();
      $(this.divNotSacnned).show();
      $(this.divScannedHouses).show();
      if (this.houseMarkerList.length > 0) {
        this.showHouseOnMap();
      }
      else {
        this.getHouses();
      }
      this.getCardNotScanedImages();
    }
    else {
      $(this.divTotalHouse).hide();
      $(this.divNotSacnned).hide();
      $(this.divScannedHouses).hide();
      this.clearHouseFromMap();
    }
  }

  showHouseOnMap() {
    if (this.houseMarkerList.length > 0) {
      for (let i = 0; i < this.houseMarkerList.length; i++) {
        if (this.houseMarkerList[i]["marker"] != null) {
          this.houseMarkerList[i]["marker"].setMap(this.map);
        }
      }
    }
  }

  getHouses() {
    this.progressData.scanedHouses = 0;
    if (this.wardLinesDataObj != null) {
      let keyArray = Object.keys(this.wardLinesDataObj);
      if (this.wardLinesDataObj["totalHouseCount"] != null) {
        this.progressData.totalHouses = this.wardLinesDataObj["totalHouseCount"];
      }
      for (let i = 0; i < keyArray.length - 3; i++) {
        let lineNo = Number(keyArray[i]);
        let houses = [];
        if (this.wardLinesDataObj[lineNo]["Houses"] != null) {
          houses = this.wardLinesDataObj[lineNo]["Houses"];
          for (let j = 0; j < houses.length; j++) {
            let lat = houses[j]["latlong"]["latitude"];
            let lng = houses[j]["latlong"]["longitude"];
            let cardNo = "";
            if (houses[j]["Basicinfo"] != null) {
              if (houses[j]["Basicinfo"]["CardNumber"] != null) {
                cardNo = houses[j]["Basicinfo"]["CardNumber"];
              }
            }
            this.setHouseMarker(cardNo, lat, lng);
          }
        }
        if (i == keyArray.length - 4) {
          this.getScanedHouses();
          if (this.selectedDate == this.toDayDate) {
            this.getRecentScanedCard();
          }
        }
      }
    }
  }

  getScanedHouses() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getScanedHouses");
    if (this.houseMarkerList.length > 0) {
      for (let i = 0; i < this.houseMarkerList.length; i++) {
        let cardNo = this.houseMarkerList[i]["cardNo"];
        let scanCardPath = "HousesCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/" + cardNo + "/scanBy";
        const rec = this.usage.recorder("getScanedHouses", "rtdb", "live");
        let scanInfoInstance = this.db.object(scanCardPath).valueChanges().subscribe((scanBy) => {
          rec(scanBy);
          this.instancesList.push({ instances: scanInfoInstance });
          if (scanBy != undefined) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getScanedHouses", scanBy);
            let houseDetail = this.houseMarkerList.find(item => item.cardNo == cardNo);
            if (houseDetail != undefined) {
              houseDetail.scanBy = scanBy;
              this.setProgressDetailScanedHouseCount(scanBy);
              this.setScanedIcon(houseDetail, houseDetail.scanBy);
            }
          }
        });
      }
    }
  }

  setProgressDetailScanedHouseCount(scanBy: any) {
    if (this.isShowAllHouse == false) {
      if (scanBy > -1) {
        this.progressData.scanedHouses = this.progressData.scanedHouses + 1;
      }
    }
    else {
      if (scanBy > -2) {
        this.progressData.scanedHouses = this.progressData.scanedHouses + 1;
      }
    }
  }

  getRecentScanedCard() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getRecentScanedCard");
    if (this.houseMarkerList.length > 0) {
      let dbPath = "HousesCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/recentScanned";
      const rec = this.usage.recorder("getRecentScanedCard", "rtdb", "live");
      let recentScanCardInstance = this.db.object(dbPath).valueChanges().subscribe(
        recentScanData => {
          rec(recentScanData);
          this.instancesList.push({ instances: recentScanCardInstance });
          if (recentScanData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getRecentScanedCard", recentScanData);
            let cardNo = recentScanData["cardNo"];
            for (let i = 0; i < this.houseMarkerList.length; i++) {
              this.houseMarkerList[i]["marker"].setAnimation(null);
              this.houseMarkerList[i]["isBounce"] = false;
            }
            let houseDetail = this.houseMarkerList.find(item => item.cardNo == cardNo);
            if (houseDetail != undefined) {
              houseDetail.isBounce = true;
              this.setScanedIcon(houseDetail, houseDetail.scanBy);
            }
            let scanTime = recentScanData["scanTime"];
            let notificationTime = new Date(this.toDayDate + " " + scanTime);
            let currentTime = new Date();
            let timeDiff = this.commonService.timeDifferenceMin(currentTime, notificationTime);
            if (timeDiff < 3) {
              if (this.isShowAllHouse == true) {
                if (recentScanData["isShowMessage"] == "yes") {
                  this.showScanedHouseMessage(cardNo, scanTime);
                }
              }
              else {
                if (recentScanData["scanBy"] != "-1") {
                  if (recentScanData["isShowMessage"] == "yes") {
                    this.showScanedHouseMessage(cardNo, scanTime);
                  }
                }
              }
            }
          }
        }
      );
    }
  }

  showAllScanedHouses() {
    if (localStorage.getItem("userType") != "External User") {
      this.progressData.scanedHouses = 0;
      if (this.isShowAllHouse == false) {
        this.isShowAllHouse = true;
      }
      else {
        this.isShowAllHouse = false;
      }
      if (this.houseMarkerList.length > 0) {
        for (let i = 0; i < this.houseMarkerList.length; i++) {
          let cardNo = this.houseMarkerList[i]["cardNo"];
          let houseDetail = this.houseMarkerList.find(item => item.cardNo == cardNo);
          if (houseDetail != undefined) {
            this.setProgressDetailScanedHouseCount(houseDetail.scanBy);
            this.setScanedIcon(houseDetail, houseDetail.scanBy);
          }
        }
      }
    }
  }

  showScanedHouseMessage(cardNo: any, scanTime: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "showScanedHouseMessage");
    let dbPath = "CardWardMapping/" + cardNo;
    const rec = this.usage.recorder("showScanedHouseMessage_cardWardMapping", "rtdb");
    let mapInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      rec(data);
      mapInstance.unsubscribe();
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "showScanedHouseMessage", data);
        let lineNo = data["line"];
        let ward = data["ward"];
        dbPath = "Houses/" + ward + "/" + lineNo + "/" + cardNo;
        const recHouse = this.usage.recorder("showScanedHouseMessage_house", "rtdb");
        let houseInstance = this.db.object(dbPath).valueChanges().subscribe((dataHouse) => {
          recHouse(dataHouse);
          houseInstance.unsubscribe();
          if (dataHouse != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "showScanedHouseMessage", dataHouse);
            let name = dataHouse["name"];
            let time = scanTime.split(":")[0] + ":" + scanTime.split(":")[1];
            let message = name + " के यहां से " + time + " बजे कचरा उठा लिया गया है";
            this.commonService.setAlertMessageWithLeftPosition("success", message, "alert alert-houses ");
          }
        });
      }
    });
  }

  setScanedIcon(houseDetail: any, scanBy: any) {
    let imgUrl = this.notScanHouseUrl;
    if (this.isShowAllHouse == false) {
      if (scanBy > -1) {
        imgUrl = this.scanHouseUrl;
      }
    }
    else {
      if (scanBy > -2) {
        imgUrl = this.scanHouseUrl;
      }
    }
    const icon = {
      url: imgUrl,
      fillOpacity: 1,
      strokeWeight: 0,
      scaledSize: new google.maps.Size(16, 15),
    }
    if (imgUrl == this.scanHouseUrl && houseDetail.isBounce == true) {
      houseDetail.marker.setAnimation(google.maps.Animation.BOUNCE);
    }
    else {
      houseDetail.marker.setAnimation(null);
    }
    houseDetail.marker.setIcon(icon);

  }

  setHouseMarker(cardNo: any, lat: any, lng: any) {
    let houseDetail = this.houseMarkerList.find(item => item.cardNo == cardNo);
    if (houseDetail != undefined) {
      houseDetail.marker.setMap(null);
      houseDetail.cardNo = null;
    }
    let imgUrl = this.notScanHouseUrl;
    let marker = new google.maps.Marker({
      position: { lat: Number(lat), lng: Number(lng) },
      map: this.map,
      icon: {
        url: imgUrl,
        fillOpacity: 1,
        strokeWeight: 0,
        scaledSize: new google.maps.Size(16, 15),
      },
    });
    this.houseMarkerList.push({ cardNo: cardNo, marker: marker, scanBy: -2, isBounce: false });
  }

  clearHouseFromMap() {
    $(this.divTotalHouse).hide();
    if (this.houseMarkerList.length > 0) {
      for (let i = 0; i < this.houseMarkerList.length; i++) {
        if (this.houseMarkerList[i]["marker"] != null) {
          this.houseMarkerList[i]["marker"].setMap(null);
        }
      }
    }
  }

  getCardNotScanedImages() {
    if (this.cardNotScanedList.length > 0) {
      return;
    }
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getCardNotScanedImages");
    this.progressData.cardNotScanedImages = 0;
    let dbPath = "HousesCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/ImagesData";
    const rec = this.usage.recorder("getCardNotScanedImages", "rtdb", "live");
    let notScanCardInstance = this.db.object(dbPath).valueChanges().subscribe((notScanedImageData) => {
      rec(notScanedImageData);
      this.instancesList.push({ instances: notScanCardInstance });
      if (notScanedImageData != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getCardNotScanedImages", notScanedImageData);
        let count = 0;
        let city = this.commonService.getFireStoreCity();
        let keyArray = Object.keys(notScanedImageData);
        for (let i = 0; i < keyArray.length; i++) {
          let lineNo = keyArray[i];
          if (lineNo != "totalCount") {
            let obj = notScanedImageData[lineNo];
            let keyArrayLine = Object.keys(obj);
            if (keyArrayLine.length > 0) {
              for (let j = 0; j < keyArrayLine.length; j++) {
                let index = keyArrayLine[j];
                if (obj[index]["cardImage"] != null) {
                  let imageUrl = this.firebaseStoragePath + city + "%2FHousesCollectionImagesData%2F" + this.selectedZone + "%2F" + this.selectedYear + "%2F" + this.selectedMonthName + "%2F" + this.selectedDate + "%2F" + lineNo + "%2F" + obj[index]["cardImage"] + "?alt=media";
                  let time = obj[index]["scanTime"].split(":")[0] + ":" + obj[index]["scanTime"].split(":")[1];
                  this.cardNotScanedList.push({
                    imageUrl: imageUrl,
                    time: time,
                    lineNo: lineNo,
                  });
                  count++;
                }
              }
            }
          }
        }
        this.progressData.cardNotScanedImages = count;
      }
    });
  }

  getParshadList() {
    const rec = this.usage.recorder("getParshadList", "assets");
    this.httpService.get("../../assets/jsons/ParshadDetail/" + this.cityName + ".json").subscribe(parshadData => {
      rec(parshadData);
      if (parshadData != null) {
        let keyArray = Object.keys(parshadData);
        if (keyArray.length > 0) {
          for (let i = 0; i < keyArray.length; i++) {
            let zone = keyArray[i];
            this.parshadList.push({ zoneNo: zone, lat: parshadData[zone]["lat"], lng: parshadData[zone]["lng"], mobile: parshadData[zone]["mobile"], name: parshadData[zone]["name"] });
          }
        }
      }
    });
  }

  getLocalStorage() {
    if (localStorage.getItem("userType") == "External User") {
      $(this.divSetting).hide();
      this.isShowAllHouse = true;
      if (this.cityName == "bhiwadi") {
        this.isShowHouses = false;
      }
    }
    (<HTMLInputElement>document.getElementById(this.chkIsShowLineNo)).checked = JSON.parse(localStorage.getItem("wardWorkTrackingLineShow"));
    (<HTMLInputElement>document.getElementById(this.chkIsShowAllDustbin)).checked = JSON.parse(localStorage.getItem("wardWorkTrackingAllDustbinShow"));
    (<HTMLInputElement>document.getElementById(this.chkIsWorkerDetail)).checked = JSON.parse(localStorage.getItem("wardWorkTrackingWorkerDetailShow"));
    (<HTMLInputElement>document.getElementById(this.chkIsWorkDetail)).checked = JSON.parse(localStorage.getItem("wardWorkTrackingWorkShow"));
    (<HTMLInputElement>document.getElementById(this.chkIsTrackRoute)).checked = JSON.parse(localStorage.getItem("wardWorkTrackingTrackRouteShow"));
    (<HTMLInputElement>document.getElementById(this.chkIsNearByWard)).checked = JSON.parse(localStorage.getItem("wardWorkTrackingNearByWardShow"));


    this.showHideWorkDetail();
    this.showHideWorkerDetail();
    this.showHideAllDustbin();
    this.showHideNearByWard();
  }

  showHideTrackRoute() {
    this.hideSetting();
    localStorage.setItem("wardWorkTrackingTrackRouteShow", (<HTMLInputElement>document.getElementById("chkIsTrackRoute")).checked.toString());
    if ((<HTMLInputElement>document.getElementById(this.chkIsTrackRoute)).checked == false) {
      if (this.routePolyline != null) {
        this.routePolyline.setMap(null);
      }
    }
    else {
      if (this.routePolyline != null) {
        this.routePolyline.setMap(this.map);
      }
      else {
        this.getRoute();
      }
    }
  }

  getRoute() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getRoute");
    let dbPath = "LocationHistory/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate;
    let archivePath = "LocationHistoryArchive/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate;
    const recArchive = this.usage.recorder("getRoute_archiveCheck", "rtdb");
    let archiveInstance = this.db.object(archivePath).valueChanges().subscribe(archiveData => {
      recArchive(archiveData);
      archiveInstance.unsubscribe();
      // date archived → read from storage, otherwise read from realtime database
      let archivePromise = archiveData != null ? this.usage.measure("getRoute_storage", "storage", "read", this.commonService.getStorageDailyWorkDetail(dbPath)) : Promise.resolve({ status: "Fail", data: {} });
      archivePromise.then((response) => {
      if (response["status"] == "Fail") {
        const recRoute = this.usage.recorder("getRoute", "rtdb");
        let routeInstance = this.db.object(dbPath).valueChanges().subscribe(
          routeData => {
            recRoute(routeData);
            routeInstance.unsubscribe();
            if (routeData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getRoute", routeData);
              let lineData = [];
              let keyArray = Object.keys(routeData);
              if (keyArray.length > 0) {
                for (let i = 0; i < keyArray.length; i++) {
                  let index = keyArray[i];
                  if (routeData[index]["lat-lng"] != null) {
                    let routeDateList = [];
                    let latLong: string = routeData[index]["lat-lng"];
                    routeDateList = latLong.substring(1, latLong.length - 1).split(')~(');
                    for (let j = 0; j < routeDateList.length; j++) {
                      let routePart = routeDateList[j].split(',');
                      if (routePart.length == 2) {
                        lineData.push({ lat: parseFloat(routePart[0]), lng: parseFloat(routePart[1]) });
                      }
                    }
                  }
                }
                if (lineData.length > 0) {
                  let line = new google.maps.Polyline({
                    path: lineData,
                    strokeColor: "blue",
                    strokeWeight: 2
                  });

                  this.routePolyline = line;
                  this.routePolyline.setMap(this.map);
                }
              }
            }
          }
        );
      }
      else {
        let lineData = [];
        let routeData = response["data"];
        let keyArray = Object.keys(routeData);
        if (keyArray.length > 0) {
          for (let i = 0; i < keyArray.length; i++) {
            let index = keyArray[i];
            if (routeData[index]["lat-lng"] != null) {
              let routeDateList = [];
              let latLong: string = routeData[index]["lat-lng"];
              routeDateList = latLong.substring(1, latLong.length - 1).split(')~(');
              for (let j = 0; j < routeDateList.length; j++) {
                let routePart = routeDateList[j].split(',');
                if (routePart.length == 2) {
                  lineData.push({ lat: parseFloat(routePart[0]), lng: parseFloat(routePart[1]) });
                }
              }
            }
          }
          if (lineData.length > 0) {
            let line = new google.maps.Polyline({
              path: lineData,
              strokeColor: "blue",
              strokeWeight: 2
            });

            this.routePolyline = line;
            this.routePolyline.setMap(this.map);
          }
        }
      }
      })
    });
  }

  setDate(filterVal: any, type: string) {
    this.commonService.setDate(this.selectedDate, filterVal, type).then((newDate: any) => {
      $(this.txtDate).val(newDate);
      if (newDate != this.selectedDate) {
        this.selectedDate = newDate;
        this.getSelectedYearMonth();
        if (this.selectedZone != "0") {
          this.getLineWeightage();
        }
      }
      else {
        this.commonService.setAlertMessage("error", "Date can not be more than today date!!!");
      }
    });
  }

  getSelectedYearMonth() {
    this.selectedYear = this.selectedDate.split("-")[0];
    this.selectedMonthName = this.commonService.getCurrentMonthName(Number(this.selectedDate.split("-")[1]) - 1);
  }

  getWardData() {
    let element = <HTMLAnchorElement>(document.getElementById("routeTrackingLink"));
    element.href = this.cityName + "/route-tracking/" + this.selectedZone;
    this.getEmployeeData();
    this.setWardBoundary();
    this.getAllLinesFromJson();
    this.getNearByWards();
    if (this.lineWeightageList.length == 0) {
      this.getWardCoveredLengthAndCompletedLinesFromSummary();
    }
    if (this.cityName != "reengus" || this.cityName != "shahpura" || this.cityName != "niwai") {
      this.getParshadDetail();
    }
    if ((<HTMLInputElement>document.getElementById(this.chkIsShowAllDustbin)).checked == true) {
      this.getDustbins();
    }
    if ((<HTMLInputElement>document.getElementById(this.chkIsTrackRoute)).checked == true) {
      this.getRoute();
    }
  }

  getWardCoveredLengthAndCompletedLinesFromSummary() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWardCoveredLengthAndCompletedLinesFromSummary");
    let dbPath = "WasteCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/Summary";
    const rec = this.usage.recorder("getWardCoveredLengthAndCompletedLinesFromSummary", "rtdb", "live");
    let summaryInstance = this.db.object(dbPath).valueChanges().subscribe(
      summaryData => {
        rec(summaryData);
        this.instancesList.push({ instances: summaryInstance });
        if (summaryData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardCoveredLengthAndCompletedLinesFromSummary", summaryData);
          if (summaryData["completedLines"] != null) {
            this.progressData.completedLines = summaryData["completedLines"];
          }
          if (summaryData["wardCoveredDistance"] != null) {
            this.progressData.coveredLength = (Number(summaryData["wardCoveredDistance"]) / 1000).toFixed(2);
          }
          if (summaryData["skippedLines"] != null) {
            this.progressData.skippedLines = summaryData["skippedLines"];
          }
        }
      }
    );
  }

  openModel(content: any, type: any) {
    if (this.selectedZone == "0") {
      this.commonService.setAlertMessage("error", "Please select zone !!!");
      return;
    }
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let windowWidth = $(window).width();
    let height = 870;
    let width = 300;
    let divHeight = "0px";
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    if (type == "lineDetail") {
      width = 900;
      height = (windowHeight * 90) / 100;
      divHeight = height - 80 + "px";
      marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    }
    else if (type == "lineSummary") {
      width = 700;
      height = (windowHeight * 90) / 100;
      divHeight = height - 80 + "px";
      marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    }
    else if (type == "notScanedImages") {
      width = windowWidth - 300;
      height = (windowHeight * 90) / 100;
      marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
      divHeight = height - 50 + "px";
    }
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", marginTop);
    if (type == "lineDetail") {
      $("#divLinePopup").css("height", divHeight);
      this.getZoneLineDetail();
    }
    else if (type == "lineSummary") {
      $("#divLinePopup").css("height", divHeight);
      this.getLineSummary();
    }
    else if (type == "notScanedImages") {
      $("#divNotScanedImages").css("height", divHeight);
    }
    this.hideSetting();
  }

  getZoneLineDetail() {
    (<HTMLInputElement>document.getElementById(this.chkIsTimerEnable)).checked = false;
    this.zoneLineList = [];
    for (let i = 0; i < this.lines.length; i++) {
      this.zoneLineList.push({ lineNo: this.lines[i]["lineNo"], length: 0, timerTime: 0, actualCoveredTime: 0, houseCount: 0, minimumCardToBeScanned: 0 });
      this.getLineActualCoveredTime(this.lines[i]["lineNo"]);
      if (i == this.lines.length - 1) {
        this.getIsEnableTimeFeature();
        this.getTimerTime();
        this.getWardLineLengthAndHouses();
        this.getMinimumCardToBeScanned();
      }
    }
  }

  getIsEnableTimeFeature() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getIsEnableTimeFeature");
    let dbPath = "Settings/WardSettings/" + this.selectedZone + "/isLineStopFeatureEnabled";
    const rec = this.usage.recorder("getIsEnableTimeFeature", "rtdb");
    let instance = this.db.object(dbPath).valueChanges().subscribe(isLineStopFeatureEnabled => {
      rec(isLineStopFeatureEnabled);
      instance.unsubscribe();
      if (isLineStopFeatureEnabled != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getIsEnableTimeFeature", isLineStopFeatureEnabled);
        if (isLineStopFeatureEnabled == "yes") {
          (<HTMLInputElement>document.getElementById(this.chkIsTimerEnable)).checked = true;
        }
      }
    });
  }

  updateTimeFeature() {
    let isLineStopFeatureEnabled = "no";
    if ((<HTMLInputElement>document.getElementById(this.chkIsTimerEnable)).checked == true) {
      isLineStopFeatureEnabled = "yes";
    }
    let dbPath = "Settings/WardSettings/" + this.selectedZone + "/";
    const payload = { isLineStopFeatureEnabled: isLineStopFeatureEnabled };
    this.usage.measure("updateTimeFeature", "rtdb", "write", this.db.object(dbPath).update(payload).then(() => payload));
    if (isLineStopFeatureEnabled == "yes") {
      this.commonService.setAlertMessage("success", "Time feature Enabled !!!");
    }
    else {
      this.commonService.setAlertMessage("success", "Time feature Disabled !!!");
    }
  }


  getLineSummary() {
    for (let i = 0; i < this.lineSummaryList.length; i++) {
      this.getLineActualCoveredTime(this.lineSummaryList[i]["lineNo"]);
      this.getScanCardCounts(this.lineSummaryList[i]["lineNo"]);
    }
  }

  exportLineSummary() {
    if (this.lineSummaryList.length > 0) {
      let htmlString = "";
      htmlString = "<table>";
      htmlString += "<tr>";
      htmlString += "<td>";
      htmlString += "Line No";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Length (meter)";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Time Taken";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Cards";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Scan Count";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Scan %";
      htmlString += "</td>";
      htmlString += "</tr>";
      for (let i = 0; i < this.lineSummaryList.length; i++) {
        htmlString += "<tr>";
        htmlString += "<td>";
        htmlString += this.lineSummaryList[i]["lineNo"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.lineSummaryList[i]["lineLength"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.lineSummaryList[i]["timeTaken"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.lineSummaryList[i]["houseCount"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.lineSummaryList[i]["scanCount"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.lineSummaryList[i]["scanPercentage"];
        htmlString += "</td>";
        htmlString += "</tr>";
      }
      htmlString += "<table>";
      let fileName = "Line-Summary-Report [" + this.selectedZone + "] [" + this.selectedDate.split('-')[2] + " " + this.commonService.getCurrentMonthShortName(Number(this.selectedDate.split('-')[1])) + " " + this.selectedDate.split('-')[0] + " " + "].xlsx";
      this.commonService.exportExcel(htmlString, fileName);
    }
  }

  exportTimeTaken() {
    if (this.zoneLineList.length > 0) {
      let htmlString = "";
      htmlString = "<table>";
      htmlString += "<tr>";
      htmlString += "<td>";
      htmlString += "Line No";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Time (min)";
      htmlString += "</td>";
      htmlString += "</tr>";
      for (let i = 0; i < this.zoneLineList.length; i++) {
        htmlString += "<tr>";
        htmlString += "<td>";
        htmlString += this.zoneLineList[i]["lineNo"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.zoneLineList[i]["actualCoveredTime"];
        htmlString += "</td>";
        htmlString += "</tr>";
      }
      htmlString += "<table>";
      let fileName = "TimeAtLine-Report [" + this.selectedZone + "] [" + this.selectedDate.split('-')[2] + " " + this.commonService.getCurrentMonthShortName(Number(this.selectedDate.split('-')[1])) + " " + this.selectedDate.split('-')[0] + " " + "].xlsx";
      this.commonService.exportExcel(htmlString, fileName);
    }
  }

  getLineActualCoveredTime(lineNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getLineActualCoveredTime");
    let dbPathLineStatus = "WasteCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/LineStatus/" + lineNo;
    const rec = this.usage.recorder("getLineActualCoveredTime", "rtdb", "live");
    let lineStatusInstance = this.db.object(dbPathLineStatus).valueChanges().subscribe((lineData) => {
      rec(lineData);
      this.instancesList.push({ instances: lineStatusInstance });
      if (lineData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getLineActualCoveredTime", lineData);
        if (lineData["end-time"] != null) {
          let lineDetail = this.zoneLineList.find(item => item.lineNo == lineNo);
          if (lineDetail != undefined) {
            lineDetail.actualCoveredTime = this.commonService.timeDifferenceMin(new Date(this.toDayDate + " " + lineData["end-time"]), new Date(this.toDayDate + " " + lineData["start-time"]));
          }
          lineDetail = this.lineSummaryList.find(item => item.lineNo == lineNo);
          if (lineDetail != undefined) {
            lineDetail.timeTaken = this.commonService.timeDifferenceMin(new Date(this.toDayDate + " " + lineData["end-time"]), new Date(this.toDayDate + " " + lineData["start-time"]));
          }
        }
      }
    });
  }

  getScanCardCounts(lineNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getScanCardCounts");
    let lineDetail = this.lineSummaryList.find(item => item.lineNo == lineNo);
    if (lineDetail != undefined) {
      let houses = lineDetail.houses;
      if (houses.length > 0) {
        for (let i = 0; i < houses.length; i++) {
          let cardNo = houses[i]["Basicinfo"]["CardNumber"];
          let scanCardPath = "HousesCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/" + cardNo + "/scanBy";
          const rec = this.usage.recorder("getScanCardCounts", "rtdb", "live");
          let scanInfoInstance = this.db.object(scanCardPath).valueChanges().subscribe((scanBy) => {
            rec(scanBy);
            this.instancesList.push({ instances: scanInfoInstance });
            if (scanBy != undefined) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getScanCardCounts", scanBy);
              if (scanBy != "-1") {
                lineDetail.scanCount = Number(lineDetail.scanCount) + 1;
                let scanPercentage = ((lineDetail.scanCount / lineDetail.houseCount) * 100).toFixed(2);
                lineDetail.scanPercentage = Number(scanPercentage);
              }
            }
          });
        }
      }
    }
  }

  getWardLineLengthAndHouses() {
    if (this.lines.length > 0) {
      for (let i = 0; i < this.lines.length; i++) {
        let lineNo = this.lines[i]["lineNo"];
        let lineDetail = this.zoneLineList.find(item => item.lineNo == lineNo);
        if (lineDetail != undefined) {
          lineDetail.length = this.lines[i]["lineLength"];
          lineDetail.houseCount = this.lines[i]["houseCount"];
        }
      }
    }
  }

  getTimerTime() {
    this.progressData.totalTimer = 0;
    const timerTimeJsonPath = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FSettings%2FTimingForLines%2F" + this.selectedZone + ".json?alt=media";
    const rec = this.usage.recorder("getTimerTime", "storage");
    let timerTimeInstance = this.httpService.get(timerTimeJsonPath).subscribe(timerTimeData => {
      rec(timerTimeData);
      timerTimeInstance.unsubscribe();
      if (timerTimeData != null) {
        let keyArray = Object.keys(timerTimeData);
        if (keyArray.length > 0) {
          let totalTimer = 0;
          for (let i = 0; i < keyArray.length; i++) {
            let lineNo = keyArray[i];
            let lineDetail = this.zoneLineList.find(item => item.lineNo == lineNo);
            if (lineDetail != undefined) {
              lineDetail.timerTime = timerTimeData[lineNo]["minimumTimeToCollectWaste"];
              totalTimer += Number(timerTimeData[lineNo]["minimumTimeToCollectWaste"]);
            }
          }
          this.progressData.totalTimer = totalTimer;
        }
      }
    });
  }

  getTotalTimer() {
    let totalTimer = 0;
    if (this.zoneLineList.length > 0) {
      for (let i = 0; i < this.zoneLineList.length; i++) {
        if ($("#txtTimer" + this.zoneLineList[i]["lineNo"]).val() != "") {
          totalTimer += Number($("#txtTimer" + this.zoneLineList[i]["lineNo"]).val());
        }
      }
      this.progressData.totalTimer = totalTimer;
    }
  }


  getMinimumCardToBeScanned() {
    const minimumCardToBeScannedJsonPath = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FSettings%2FMinimumCardToBeScannedForLines%2F" + this.selectedZone + ".json?alt=media";
    const rec = this.usage.recorder("getMinimumCardToBeScanned", "storage");
    let minimumCardToBeScannedInstance = this.httpService.get(minimumCardToBeScannedJsonPath).subscribe(minimumCardToBeScannedData => {
      rec(minimumCardToBeScannedData);
      minimumCardToBeScannedInstance.unsubscribe();
      if (minimumCardToBeScannedData != null) {

        let keyArray = Object.keys(minimumCardToBeScannedData);
        if (keyArray.length > 0) {
          for (let i = 0; i < keyArray.length; i++) {
            let lineNo = keyArray[i];
            let lineDetail = this.zoneLineList.find(item => item.lineNo == lineNo);
            if (lineDetail != undefined) {
              lineDetail.minimumCardToBeScanned = minimumCardToBeScannedData[lineNo]["minimumCardToBeScanned"];
            }
          }
        }
      }
    });
  }

  updateLineMinimumCardToBeScanned() {
    if (this.zoneLineList != null) {
      const obj = {};
      for (let i = 0; i < this.zoneLineList.length; i++) {
        let lineNo = this.zoneLineList[i]["lineNo"];
        let minimumCardToBeScanned = $('#txtMinimumCardToBeScanned' + lineNo).val();
        this.zoneLineList[i]["minimumCardToBeScanned"] = minimumCardToBeScanned;
        obj[lineNo] = { minimumCardToBeScanned: minimumCardToBeScanned };
      }
      this.usage.track("updateLineMinimumCardToBeScanned", "storage", "write", obj, this.usage.begin());
      this.commonService.saveJsonFile(obj, this.selectedZone + ".json", "/Settings/MinimumCardToBeScannedForLines/");
      this.commonService.setAlertMessage("success", "Data saved successfully !!!");
    }
  }

  updateLineTimerTime() {
    if (this.zoneLineList != null) {
      const obj = {};
      for (let i = 0; i < this.zoneLineList.length; i++) {
        let lineNo = this.zoneLineList[i]["lineNo"];
        let timerTime = $('#txtTimer' + lineNo).val();
        this.updateLineTimerInRealtimeDatabase(lineNo, this.zoneLineList[i]["timerTime"], timerTime);
        this.zoneLineList[i]["timerTime"] = timerTime;
        obj[lineNo] = { minimumTimeToCollectWaste: timerTime };
      }
      this.usage.track("updateLineTimerTime", "storage", "write", obj, this.usage.begin());
      this.commonService.saveJsonFile(obj, this.selectedZone + ".json", "/Settings/TimingForLines/");
      this.commonService.setAlertMessage("success", "Data saved successfully !!!");
    }
  }

  updateLineTimerInRealtimeDatabase(lineNo: any, preTimerTime: any, timerTime: any) {
    let dbPath = "Settings/LinewiseTimingDetailsInWard/" + this.selectedZone + "/" + lineNo;
    if (preTimerTime != timerTime) {
      const payload = { minimumTimeToCollectWaste: timerTime == 0 ? null : timerTime };
      this.usage.measure("updateLineTimerInRealtimeDatabase", "rtdb", "write", this.db.object(dbPath).update(payload).then(() => payload));
    }
  }

  closeModel() {
    this.modalService.dismissAll();
  }

  showHideAllDustbin() {
    this.hideSetting();
    localStorage.setItem("wardWorkTrackingAllDustbinShow", (<HTMLInputElement>document.getElementById("chkIsShowAllDustbin")).checked.toString());
    if ((<HTMLInputElement>document.getElementById(this.chkIsShowAllDustbin)).checked == false) {
      this.clearDustbinFromMap();
    }
    else {
      if (this.dustbinMarkerList.length > 0) {
        this.showDustbinOnMap();
      }
      else {
        this.getDustbins();
      }
    }
  }

  clearDustbinFromMap() {
    $(this.divDustbinDetail).hide();
    if (this.dustbinMarkerList.length > 0) {
      for (let i = 0; i < this.dustbinMarkerList.length; i++) {
        if (this.dustbinMarkerList[i]["marker"] != null) {
          this.dustbinMarkerList[i]["marker"].setMap(null);
        }
      }
    }
  }

  showDustbinOnMap() {
    $(this.divDustbinDetail).show();
    if (this.dustbinMarkerList.length > 0) {
      for (let i = 0; i < this.dustbinMarkerList.length; i++) {
        if (this.dustbinMarkerList[i]["marker"] != null) {
          this.dustbinMarkerList[i]["marker"].setMap(this.map);
        }
      }
    }
  }

  getDustbins() {
    $(this.divDustbinDetail).show();
    if (this.dustbinList.length == 0) {
      this.dustbinList = JSON.parse(localStorage.getItem("dustbin"));
    }
    if (this.selectedZone != "0") {
      let zoneDustbins = this.dustbinList.filter(item => item.ward == this.selectedZone);
      if (zoneDustbins.length > 0) {
        this.progressData.totalDustbin = zoneDustbins.length;
        for (let i = 0; i < zoneDustbins.length; i++) {
          let dustbin = zoneDustbins[i]["dustbin"];
          let lat = zoneDustbins[i]["lat"];
          let lng = zoneDustbins[i]["lng"];
          let markerUrl = this.defaultCircularDustbinUrl;
          if (zoneDustbins[i]["type"] == "Rectangular") {
            markerUrl = this.defaultRectangularDustbinUrl;
            this.progressData.rectangularDustbin += 1;
          }
          else {
            this.progressData.circularDustbin += 1;
          }
          let contentString = '<br/>' + zoneDustbins[i]["address"];
          this.setDustbinMarker(dustbin, lat, lng, markerUrl, contentString, zoneDustbins[i]["type"]);
          if (i == zoneDustbins.length - 1) {
            this.getWardAssignedDustbin();
          }
        }
      }
    }
  }

  setDustbinMarker(dustbin: any, lat: any, lng: any, markerUrl: any, contentString: any, type: any) {
    let marker = new google.maps.Marker({
      position: { lat: Number(lat), lng: Number(lng) },
      map: this.map,
      icon: {
        url: markerUrl,
        fillOpacity: 1,
        strokeWeight: 0,
        scaledSize: new google.maps.Size(25, 31),
        labelOrigin: new google.maps.Point(15, 25)
      }
    });

    let infowindow = new google.maps.InfoWindow({
      content: contentString
    });

    marker.addListener('click', function () {
      infowindow.open(this.map, marker);
    });

    this.dustbinMarkerList.push({ dustbin: dustbin, marker: marker, type: type });
  }

  getWardAssignedDustbin() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getWardAssignedDustbin");
    if (this.dustbinList.length > 0) {
      let dbPath = "DustbinData/DustbinAssignToWard/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/" + this.selectedZone;
      const rec = this.usage.recorder("getWardAssignedDustbin", "rtdb", "live");
      let dustbinAssignedInstance = this.db.object(dbPath).valueChanges().subscribe(
        dustbinAssignedData => {
          rec(dustbinAssignedData);
          this.instancesList.push({ instances: dustbinAssignedInstance });
          if (dustbinAssignedData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getWardAssignedDustbin", dustbinAssignedData);
            if (dustbinAssignedData["bins"] != null) {
              let bins = dustbinAssignedData["bins"].split(',');
              let binList = [];
              for (let i = 0; i < bins.length; i++) {
                binList.push({ dustbin: bins[i].trim(), status: 'assigned' });
              }
              let completedBins = [];
              if (dustbinAssignedData["completedBins"] != null) {
                completedBins = dustbinAssignedData["completedBins"].split(',');
                for (let i = 0; i < completedBins.length; i++) {
                  let binDetail = binList.find(item => item.dustbin == completedBins[i].trim())
                  if (binDetail != undefined) {
                    binDetail.status = "picked";
                  }
                }
              }
              for (let i = 0; i < binList.length; i++) {
                let dustbinDetail = this.dustbinMarkerList.find(item => item.dustbin == binList[i]["dustbin"].trim());
                if (dustbinDetail != undefined) {
                  let imgUrl = this.defaultRectangularAssignedDustbinUrl;
                  if (binList[i]["status"] == "picked") {
                    imgUrl = this.defaultRectangularPickedDustbinUrl;
                  }
                  if (dustbinDetail.type != "Rectangular") {
                    imgUrl = this.defaultCircularAssignedDustbinUrl;
                    if (binList[i]["status"] == "picked") {
                      imgUrl = this.defaultCircularPickedDustbinUrl;
                    }
                  }
                  this.setIconForDustbinMarker(dustbinDetail, imgUrl);
                }
              }
            }
          }
        }
      );
    }
  }

  setIconForDustbinMarker(dustbinDetail: any, imgUrl: any) {
    const icon = {
      url: imgUrl,
      fillOpacity: 1,
      strokeWeight: 0,
      scaledSize: new google.maps.Size(25, 31),
      labelOrigin: new google.maps.Point(15, 25)
    }
    dustbinDetail.marker.setIcon(icon);
  }

  changeZoneSelection(filterVal: any) {
    if (filterVal == "0") {
      if (this.wardBoundary != undefined) {
        this.wardBoundary[0]["line"].setMap(null);
      }
      this.clearMapAll();
      this.resetData();
      return;
    }
    this.selectedZone = filterVal;
    this.getLineWeightage();
  }

  resetData() {
    if (this.instancesList.length > 0) {
      for (let i = 0; i < this.instancesList.length; i++) {
        this.instancesList[i]["instances"].unsubscribe();
      }
      this.instancesList = [];
    }
    if (this.vehicleMarker != null) {
      this.vehicleMarker.setMap(null);
    }
    if (this.wardStartMarker != null) {
      this.wardStartMarker.setMap(null);
    }
    if (this.wardEndMarker != null) {
      this.wardEndMarker.setMap(null);
    }
    if (this.routePolyline != null) {
      this.routePolyline.setMap(null)
    }
    this.routePolyline = null;
    this.wardLinesDataObj = null;
    this.progressData.completedLines = 0;
    this.progressData.coveredLength = "0";
    this.progressData.skippedLines = 0;
    this.progressData.totalLines = 0;
    this.progressData.wardLength = "0";
    this.progressData.driverMobile = "";
    this.progressData.driverName = "---";
    this.progressData.helperMobile = "";
    this.progressData.helperName = "---";
    this.progressData.secondHelperName = "";
    this.progressData.parshadMobile = "";
    this.progressData.parshadName = "";
    this.progressData.totalDustbin = 0;
    this.progressData.circularDustbin = 0;
    this.progressData.rectangularDustbin = 0;
    this.progressData.totalHouses = 0;
    this.progressData.cardNotScanedImages = 0;
    this.progressData.scanedHouses = 0;
    this.clearHouseFromMap();
    this.houseMarkerList = [];
    this.cardNotScanedList = [];
    this.lineWeightageList = [];
    $(this.divNotSacnned).hide();
    $(this.divScannedHouses).hide();
    $(this.divTotalHouse).hide();

  }

  setWardBoundary() {
    const rec = this.usage.recorder("setWardBoundary", "assets");
    this.commonService.getWardBoundary(this.selectedZone, this.wardBoundary, this.strokeWeight).then((boundaryData: any) => {
      rec(null); // map objects, not raw data: records timing only
      if (this.wardBoundary != undefined) {
        this.wardBoundary[0]["line"].setMap(null);
      }
      this.wardBoundary = boundaryData;
      this.wardBoundary[0]["line"].setMap(this.map);
      const bounds = new google.maps.LatLngBounds();
      for (let i = 0; i < this.wardBoundary[0]["latLng"].length; i = (i + 5)) {
        bounds.extend({ lat: Number(this.wardBoundary[0]["latLng"][i]["lat"]), lng: Number(this.wardBoundary[0]["latLng"][i]["lng"]) });
      }
      this.map.fitBounds(bounds);
    });
  }

  clearMapAll() {
    this.clearHouseFromMap();
    if (this.wardLineNoMarker.length > 0) {
      for (let i = 0; i < this.wardLineNoMarker.length; i++) {
        if (this.wardLineNoMarker[i]["marker"] != null) {
          this.wardLineNoMarker[i]["marker"].setMap(null);
        }
      }
      this.wardLineNoMarker = [];
    }
    if (this.polylines.length > 0) {
      for (let i = 0; i < this.polylines.length; i++) {
        if (this.polylines[i] != null) {
          this.polylines[i].setMap(null);
        }
      }
      this.polylines = [];
    }
    if (this.dustbinMarkerList.length > 0) {
      for (let i = 0; i < this.dustbinMarkerList.length; i++) {
        if (this.dustbinMarkerList[i]["marker"] != null) {
          this.dustbinMarkerList[i]["marker"].setMap(null);
        }
      }
      this.dustbinMarkerList = [];
    }
    if (this.skipLineMarker != null) {
      this.skipLineMarker.setMap(null);
    }
    this.skipLineMarker = null;
    if (this.lineStartEndMarkerList.length > 0) {
      for (let i = 0; i < this.lineStartEndMarkerList.length; i++) {
        if (this.lineStartEndMarkerList[i]["marker"] != null) {
          this.lineStartEndMarkerList[i]["marker"].setMap(null);
        }
      }
      this.lineStartEndMarkerList = [];
    }
  }

  getAllLinesFromJson() {
    this.clearMapAll();
    const rec = this.usage.recorder("getAllLinesFromJson", "storage");
    this.commonService.getWardLine(this.selectedZone, this.selectedDate).then((linesData: any) => {
      rec(linesData);
      this.lines = [];
      this.lineSummaryList = [];
      this.wardLinesDataObj = JSON.parse(linesData);
      let keyArray = Object.keys(this.wardLinesDataObj);
      this.progressData.totalLines = this.wardLinesDataObj["totalLines"];
      this.progressData.wardLength = (parseFloat(this.wardLinesDataObj["totalWardLength"]) / 1000).toFixed(2);
      for (let i = 0; i < keyArray.length - 3; i++) {
        let lineNo = Number(keyArray[i]);
        let points = this.wardLinesDataObj[lineNo]["points"];
        let lineLength = 0;
        let houses = [];
        if (this.wardLinesDataObj[lineNo]["Houses"] != null) {
          houses = this.wardLinesDataObj[lineNo]["Houses"];
        }
        if (this.wardLinesDataObj[lineNo]["lineLength"] != null) {
          lineLength = this.wardLinesDataObj[lineNo]["lineLength"];
        }
        var latLng = [];
        for (let j = 0; j < points.length; j++) {
          latLng.push({ lat: points[j][0], lng: points[j][1] });
          if (j == 0) {
            this.setLineStartMarker(points[j][0], points[j][1]);
          }
        }

        this.lines.push({
          lineNo: lineNo,
          latlng: latLng,
          color: "#60c2ff",
          lineLength: lineLength,
          houseCount: houses.length,
          lineStatus: ""
        });
        this.lineSummaryList.push({ lineNo: lineNo, lineLength: lineLength, houses: houses, houseCount: houses.length, timeTaken: 0, scanCount: 0, scanPercentage: 0 });
        this.plotLineOnMap(lineNo, latLng, i);
      }
      this.setWardStartMarker();
      this.setWardEndMarker();

      if ((<HTMLInputElement>document.getElementById(this.chkIsShowLineNo)).checked == true) {
        this.showHideLineNo();
      }
      if ((<HTMLInputElement>document.getElementById(this.chkIsShowHouse)).checked == true || this.selectedZone != "0") {
        this.showHouse();
      }
      $(this.divLoader).hide();
      this.usage.pageLoaded(); // ward lines drawn and loader hidden
    }, error => {
      $(this.divLoader).hide();
    });
  }

  setLineStartMarker(lat: any, lng: any) {
    let marker = new google.maps.Marker({
      position: { lat: Number(lat), lng: Number(lng) },
      map: this.map,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: "black",
        fillOpacity: 0.6,
        strokeColor: 'black',
        strokeOpacity: 0.9,
        strokeWeight: 1,
        scale: 3
      }
    });
    if ((<HTMLInputElement>document.getElementById(this.chkIsShowLineNo)).checked == false) {
      marker.setMap(null);
    }
    this.lineStartEndMarkerList.push({ marker: marker });
  }

  plotLineOnMap(lineNo: any, latlng: any, index: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "plotLineOnMap");
    let dbPathLineStatus = "WasteCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/LineStatus/" + lineNo + "/Status";
    const rec = this.usage.recorder("plotLineOnMap", "rtdb", "live");
    let lineStatusInstance = this.db.object(dbPathLineStatus).valueChanges().subscribe((lineStatus) => {
      rec(lineStatus);
      this.instancesList.push({ instances: lineStatusInstance });
      let strokeColor = this.commonService.getLineColor(null);
      if (lineStatus != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "plotLineOnMap", lineStatus);
        strokeColor = this.commonService.getLineColor(lineStatus);
        if (this.polylines[index] != undefined) {
          this.polylines[index].setMap(null);
        }
        let lineDetail = this.lines.find(item => item.lineNo == lineNo);
        if (lineDetail != undefined) {
          lineDetail.lineStatus = lineStatus;
          lineDetail.color = strokeColor;
        }
      }
      const iconsetngs = {
        path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW
      };
      let line = new google.maps.Polyline({
        path: latlng,
        strokeColor: strokeColor,
        strokeWeight: 2,
        icons: [{
          icon: iconsetngs,
          repeat: "60px",
          offset: '100%'
        }]
      });
      this.polylines[index] = line;
      this.polylines[index].setMap(this.map);
      if (this.lineWeightageList.length > 0) {
        this.getCompletedLinesAndCoveredLength();
      }
    });
  }

  getCompletedLinesAndCoveredLength() {
    if (this.lines.length > 0) {
      let percentage = 0;
      let skippedLines = 0;
      let skippedPercentage = 0;
      let lineLength = 0;
      let actualLineCompleted = 0;
      let lastLineNo = 0;
      for (let i = 0; i < this.lines.length; i++) {
        let lineNo = this.lines[i]["lineNo"];
        if (this.lines[i]["lineStatus"] == "LineCompleted") {
          lastLineNo = lineNo;
          actualLineCompleted++;
          lineLength += Number(this.lines[i]["lineLength"]);
          let lineWeight = 1;
          let lineWeightDetail = this.lineWeightageList.find(item => item.lineNo == lineNo);
          if (lineWeightDetail != undefined) {
            lineWeight = Number(lineWeightDetail.weightage);
            percentage += (100 / Number(this.progressData.totalLines)) * lineWeight;
          }
        }
        else if (this.lines[i]["lineStatus"] == "Skipped") {
          skippedLines++;
        }
      }
      this.progressData.skippedLines = skippedLines;
      if (skippedLines > 0) {
        skippedPercentage = 100 - ((skippedLines / Number(this.progressData.totalLines)) * 100);
        if (percentage > skippedPercentage) {
          percentage = skippedPercentage;
        }
      }
      if (percentage > 100) {
        percentage = 100;
      }

      this.progressData.completedLines = Number(((Number(percentage.toFixed(0)) * this.progressData.totalLines) / 100).toFixed(0));
      this.progressData.coveredLength = (lineLength / 1000).toFixed(2);

      let lineDifference = this.progressData.completedLines - actualLineCompleted;
      if (lineDifference == 0) {
        this.progressData.coveredLength = (lineLength / 1000).toFixed(2);
      }
      else {
        for (let j = (lastLineNo + 1); j <= (lastLineNo + lineDifference); j++) {
          lineLength += Number(this.lines[j]["lineLength"]);
        }
        this.progressData.coveredLength = (lineLength / 1000).toFixed(2);
      }
    }
  }

  getLineWeightage() {
    this.resetData();
    $(this.divLoader).show();
    let wardDetail = this.wardForWeightageList.find(item => item.zoneNo == this.selectedZone);
    if (wardDetail != undefined) {
      const rec = this.usage.recorder("getLineWeightage", "storage");
      this.commonService.getWardLineWeightage(this.selectedZone, this.selectedDate).then((lineList: any) => {
        rec(lineList);
        this.lineWeightageList = lineList;
        this.getWardData();
      });
    }
    else {
      this.getWardData();
    }
  }

  setWardStartMarker() {
    if (this.lines.length > 0) {
      let latLngArray = [];
      if (this.lines[0]["latlng"].length > 0) {
        latLngArray = this.lines[0]["latlng"];
        let lat = latLngArray[0]["lat"];
        let lng = latLngArray[0]["lng"];
        this.wardStartMarker = new google.maps.Marker({
          position: { lat: Number(lat), lng: Number(lng) },
          map: this.map,
          icon: {
            url: this.wardStartUrl,
            fillOpacity: 1,
            strokeWeight: 0,
            scaledSize: new google.maps.Size(32, 40),
            origin: new google.maps.Point(0, 0),
          },
        });
      }
    }
  }

  setWardEndMarker() {
    if (this.lines.length > 0) {
      let latLngArray = [];
      if (this.lines[this.lines.length - 1]["latlng"].length > 0) {
        latLngArray = this.lines[this.lines.length - 1]["latlng"];
        let lat = latLngArray[latLngArray.length - 1]["lat"];
        let lng = latLngArray[latLngArray.length - 1]["lng"];
        this.wardEndMarker = new google.maps.Marker({
          position: { lat: Number(lat), lng: Number(lng) },
          map: this.map,
          icon: {
            url: this.wardEndUrl,
            fillOpacity: 1,
            strokeWeight: 0,
            scaledSize: new google.maps.Size(32, 40),
            origin: new google.maps.Point(0, 0),
          },
        });
      }
    }
  }



  setLineNoMarker(lineNo: any, lat: any, lng: any) {
    let marker = new google.maps.Marker({
      position: { lat: Number(lat), lng: Number(lng) },
      map: this.map,
      icon: {
        url: this.invisibleImageUrl,
        fillOpacity: 1,
        strokeWeight: 0,
        scaledSize: new google.maps.Size(32, 40),
        origin: new google.maps.Point(0, 0),
      },
      label: {
        text: lineNo.toString(),
        color: "#000",
        fontSize: "13px",
        fontWeight: "bold",
      },
    });
    this.wardLineNoMarker.push({ marker });
  }

  getEmployeeData() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getEmployeeData");
    let workDetailsPath = "WasteCollectionInfo/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate + "/WorkerDetails";
    const rec = this.usage.recorder("getEmployeeData", "rtdb");
    let workDetails = this.db.object(workDetailsPath).valueChanges().subscribe((workerData) => {
      rec(workerData);
      workDetails.unsubscribe();
      if (workerData != undefined) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getEmployeeData", workerData);
        let driverList = workerData["driver"].toString().split(",");
        let helperList = workerData["helper"].toString().split(",");
        let driverId = driverList[driverList.length - 1].trim();
        let helperId = helperList[helperList.length - 1].trim();
        this.getEmployee(driverId, "driver");
        this.getEmployee(helperId, "helper");

        if (workerData["secondHelper"] != null) {
          let secondHelperList = workerData["secondHelper"].toString().split(",");
          let secondHelperId = secondHelperList[secondHelperList.length - 1].trim();
          this.getEmployee(secondHelperId, "secondHelper");
        }
        if (workerData["vehicle"] != null) {
          let vehicleList = workerData["vehicle"].split(',');
          if (vehicleList.length > 0) {
            if (this.selectedDate == this.toDayDate) {
              this.getVehicleLocation(vehicleList[vehicleList.length - 1].trim());
            }
          }
        }
      } else {
        this.commonService.setAlertMessage("success", "Work is not assigned for the selected date!!!");
      }
    });
  }

  getEmployee(empId: any, empType: any) {
    const rec = this.usage.recorder("getEmployee", "rtdb"); // may be served from localStorage cache
    this.commonService.getEmplyeeDetailByEmployeeId(empId).then((employee) => {
      rec(employee);
      if (empType == "driver") {
        this.progressData.driverName = employee["name"] != null ? employee["name"].toUpperCase() : "Not Assigned";
        this.progressData.driverMobile = employee["mobile"] != null ? employee["mobile"] : "---";
      } else if (empType == "helper") {
        this.progressData.helperName = employee["name"] != null ? employee["name"].toUpperCase() : "Not Assigned";
        this.progressData.helperMobile = employee["mobile"] != null ? employee["mobile"] : "---";
      } else {
        this.progressData.secondHelperName = employee["name"] != null ? employee["name"].toUpperCase() : "";
      }
    });
  }

  getParshadDetail() {
    if (this.parhadhouseMarker != null) {
      this.parhadhouseMarker.setMap(null);
      this.parhadhouseMarker = null;
    }
    if (this.parshadList.length > 0) {
      let parshadDetail = this.parshadList.find(item => item.zoneNo == this.selectedZone);
      if (parshadDetail != undefined) {
        this.progressData.parshadName = parshadDetail.name;
        this.progressData.parshadMobile = parshadDetail.mobile;
        this.setParshadHouseMarker(parshadDetail.lat, parshadDetail.lng);
      }
    }
  }

  setParshadHouseMarker(lat: any, lng: any) {
    this.parhadhouseMarker = new google.maps.Marker({
      position: { lat: Number(lat), lng: Number(lng) },
      map: this.map,
      icon: {
        url: this.parshadMarkerImageUrl,
        fillOpacity: 1,
        strokeWeight: 0,
        scaledSize: new google.maps.Size(45, 30),
      },
    });
  }

  setDefaultMap() {
    let mapProp = this.commonService.initMapProperties();
    this.map = new google.maps.Map(this.gmap.nativeElement, mapProp);
    this.map.setOptions({ zoomControl: false });
  }

  getZones() {
    return new Promise((resolve) => {
      this.zoneList = [];
      this.zoneList = JSON.parse(localStorage.getItem("latest-zones"));
      this.zoneList[0]["zoneName"] = "--Select Zone--";
      resolve(true);
    });
  }

  setHeight() {
    $(".navbar-toggler").show();
    $("#divMap").css("height", $(window).height() - 80);
  }

  showHideLineLineDirection() {
    if ((<HTMLInputElement>document.getElementById(this.chkIsShowLineNo)).checked == true) {
      if (this.lineStartEndMarkerList.length > 0) {
        for (let i = 0; i < this.lineStartEndMarkerList.length; i++) {
          if (this.lineStartEndMarkerList[i]["marker"] != null) {
            this.lineStartEndMarkerList[i]["marker"].setMap(this.map);
          }
        }
      }
    }
    else {
      if (this.lineStartEndMarkerList.length > 0) {
        for (let i = 0; i < this.lineStartEndMarkerList.length; i++) {
          if (this.lineStartEndMarkerList[i]["marker"] != null) {
            this.lineStartEndMarkerList[i]["marker"].setMap(null);
          }
        }
      }
    }
  }

  showLineNo() {
    localStorage.setItem("wardWorkTrackingLineShow", (<HTMLInputElement>document.getElementById("chkIsShowLineNo")).checked.toString());
    this.showHideLineNo();
    this.showHideLineLineDirection();
    this.hideSetting();
  }

  showHideLineNo() {
    if ((<HTMLInputElement>document.getElementById(this.chkIsShowLineNo)).checked == true || this.wardLineNoMarker.length == 0) {
      for (let i = 0; i < this.lines.length; i++) {
        let lineNo = this.lines[i]["lineNo"];
        let latlng = this.lines[i]["latlng"];
        let lat = latlng[0]["lat"];
        let lng = latlng[0]["lng"];
        this.setLineNoMarker(lineNo, lat, lng);
      }
    }
    else {
      for (let i = 0; i < this.wardLineNoMarker.length; i++) {
        if (this.wardLineNoMarker[i]["marker"] != null || (<HTMLInputElement>document.getElementById(this.chkIsShowLineNo)).checked == false) {
          this.wardLineNoMarker[i]["marker"].setMap(null);
        }
        else if (this.wardLineNoMarker[i]["marker"] != null || (<HTMLInputElement>document.getElementById(this.chkIsShowLineNo)).checked == true) {
          this.wardLineNoMarker[i]["marker"].setMap(this.map);
        }
      }
    }
  }

  hideSetting() {
    let element = <HTMLElement>document.getElementById("collapsetwo");
    let className = element.className;
    $("#collapsetwo").removeClass(className);
    $("#collapsetwo").addClass("panel-collapse collapse in");
  }

  showSkipLineDetail(content: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "showSkipLineDetail");
    this.skipLineList = [];
    let dbPath = "SkipCaptureImage/" + this.selectedZone + "/" + this.selectedYear + "/" + this.selectedMonthName + "/" + this.selectedDate;
    const rec = this.usage.recorder("showSkipLineDetail", "rtdb");
    let skipLineInstance = this.db.object(dbPath).valueChanges().subscribe(
      skipLineData => {
        rec(skipLineData);
        skipLineInstance.unsubscribe();
        if (skipLineData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "showSkipLineDetail", skipLineData);
          let keyArray = Object.keys(skipLineData);
          if (keyArray.length > 0) {
            for (let i = 0; i < keyArray.length; i++) {
              let index = keyArray[i];
              this.skipLineList.push({ lineNo: index, imageUrl: skipLineData[index]["imageUrl"], time: skipLineData[index]["time"], reason: skipLineData[index]["reason"], latLng: skipLineData[index]["latLng"] });
            }
          }
          this.modalService.open(content, { size: "lg" });
          let windowHeight = $(window).height();
          let windowWidth = $(window).width();
          let height = 870;
          let width = windowWidth - 300;
          height = (windowHeight * 90) / 100;
          let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
          let divHeight = height - 50 + "px";
          $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
          $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
          $("div .modal-dialog-centered").css("margin-top", marginTop);
          $("#divStatus").css("height", divHeight);
        }
        else {
          this.commonService.setAlertMessage("error", "No Skipped Lines!!!");
        }
      }
    );
  }

  showSkippedMarker(latLng: any) {
    if (this.skipLineMarker != null) {
      this.skipLineMarker.setMap(null);
    }
    this.skipLineMarker = null;
    let lat = latLng.split(',')[0];
    let lng = latLng.split(',')[1];
    this.skipLineMarker = new google.maps.Marker({
      position: { lat: Number(lat), lng: Number(lng) },
      map: this.map,
      icon: {
        url: this.skippedMarkerUrl,
        fillOpacity: 1,
        strokeWeight: 0,
        scaledSize: new google.maps.Size(45, 50),
      },
    });
    this.skipLineMarker.setAnimation(google.maps.Animation.BOUNCE);
    this.closeModel();
  }

  ngOnDestroy() {
    if (this.instancesList.length > 0) {
      for (let i = 0; i < this.instancesList.length; i++) {
        this.instancesList[i]["instances"].unsubscribe();
      }
    }
    this.usage.end();
  }
}

export class progressDetail {
  totalLines: number;
  completedLines: number;
  skippedLines: number;
  wardLength: string;
  coveredLength: string;
  driverName: string;
  driverMobile: string;
  helperName: string;
  secondHelperName: string;
  helperMobile: string;
  parshadName: string;
  parshadMobile: string;
  totalDustbin: number;
  rectangularDustbin: number;
  circularDustbin: number;
  totalHouses: number;
  cardNotScanedImages: number;
  scanedHouses: number;
  totalTimer: number;
}
