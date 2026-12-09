
/// <reference types="@types/googlemaps" />
import * as jsPDF from "jspdf";
import "jspdf-autotable";

import { Component, ViewChild, ElementRef, OnInit } from "@angular/core";
import { AngularFireDatabase, AngularFireList, AngularFireObject } from "angularfire2/database";
import { AngularFireModule } from "angularfire2";
import { HttpClient } from "@angular/common/http";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
//services
import { CommonService } from "../../services/common/common.service";
import * as $ from "jquery";
import { ActivatedRoute, Router } from "@angular/router";
import { FirebaseService } from "../../firebase.service";
import { BackEndServiceUsesHistoryService } from '../../services/common/back-end-service-uses-history.service';

@Component({
  selector: "app-ward-scancard-report",
  templateUrl: "./ward-scancard-report.component.html",
  styleUrls: ["./ward-scancard-report.component.scss"],
})
export class WardScancardReportComponent implements OnInit {
  constructor(public fs: FirebaseService, private modalService: NgbModal, private besuh: BackEndServiceUsesHistoryService, public af: AngularFireModule, public httpService: HttpClient, private actRoute: ActivatedRoute, private commonService: CommonService) { }

  wardList: any[];
  selectedCircle: any;
  selectedDate: any;
  toDayDate: any;
  wardDataList: any[] = [];
  wardScaanedList: any[] = [];
  wardScanedListFiltered: any[] = [];
  totalScanedCards: any;
  isFirst = true;
  db: any;
  public cityName: any;
  public isEcogram: any;
  public isImage:any;
  serviceName = "ward-scan-card-report";
  circleList: any[] = [];
  settingsPageName = "Ward Scan Card Report";
  userType: any;
  header = [["Card No.", "Name", "RFID", "Time", "Scaned By"]];
  headerEcogram = [["Card No.", "Waste Category", "Time", "Scaned By"]];
  headerWard = [["Ward No.", "Ward Length(km)", "Covered Length(km)"]];
  txtDateFrom = "#txtDateFrom";
  txtDateTo = "#txtDateTo";
  cardList: any[] = [];
  tableData = [[]];
  selectedWard: any;
  cardExportList: any[] = [];
  wasteCategoryList: any[] = [];
  selectedImage: string = '';
  selectedScanRow: any = null;

  // In wasteCategory values ke liye scan card image available hoti hai
  wastePhotoCategories: string[] = ["Segregated", "Two Bin Segregation", "Three Bin Segregation", "Four Bin Segregation", "No Segregation", "No Waste"];

  ngOnInit() {
    this.isImage="0";
    // Case ya extra space ki wajah se city match fail na ho, isliye normalize kar rahe hain.
    this.cityName = (localStorage.getItem("cityName") || "").trim().toLowerCase();
    if (this.cityName == "devtest" || this.cityName == "ecogram" || this.cityName == "jaipur-civil-line" || this.cityName == "jaipur-kishanpole" || this.cityName == "chennai" || this.cityName == "bharatpur" || this.cityName == "itarsi" || this.cityName == "vidisha") {
      this.isEcogram = "1";
      $("#divEcogram").show();
      this.totalScanedCards = 0;
      if (this.cityName == "chennai") {
        this.wasteCategoryList = [{ category: "All Segregated" }, { category: "Wet, Dry & Hazardous Segregated" }, { category: "Wet, Dry & Sanitary Segregated" }, { category: "Wet & Dry Segregated" }, { category: "No-Segregated" }, { category: "No Waste" }];
      } if (this.cityName == "bharatpur" || this.cityName == "devtest" || this.cityName == "itarsi" || this.cityName == "vidisha") {
        this.isImage="1";
        this.wasteCategoryList = [{ category: "Segregated" }, { category: "Non-Segregated" }, { category: "No Waste" }];
      }
      else {
        this.wasteCategoryList = [{ category: "Segregated" }, { category: "Non-Segregated" }, { category: "No Waste" }];
      }
    }
    else {
      this.isEcogram = "0";
      $("#divEcogram").hide();
    }
    this.userType = localStorage.getItem("userType");
    this.db = this.fs.getDatabaseByCity(this.cityName);
    this.commonService.savePageLoadHistory("General-Reports", "Ward-Scan-Card-Report", localStorage.getItem("userID"));
    this.showLoder();
    this.toDayDate = this.commonService.setTodayDate();
    this.selectedDate = this.toDayDate;
    $("#txtDate").val(this.selectedDate);
    this.selectedWard = "";
    this.getWards();
  }

  showLoder() {
    $("#divLoader").show();
    setTimeout(() => {
      $("#divLoader").hide();
    }, 4000);
  }



  openModel(content: any) {
    if (this.selectedWard == "") {
      this.commonService.setAlertMessage("error", "Please select ward");
      return;
    }
    if (this.cardList.length == 0) {
      this.getWardCards();
    }
    this.modalService.open(content, { size: 'lg' });
    let windowHeight = $(window).height();
    let windowWidth = $(window).width();
    let height = 240;
    let width = 400;
    let marginTop = "0px";
    marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    $('div .modal-content').parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $('div .modal-content').css("height", height + "px").css("width", "" + width + "px");
    $('div .modal-dialog-centered').css("margin-top", "26px");

    $(this.txtDateFrom).val(this.toDayDate);
    $(this.txtDateTo).val(this.toDayDate);
  }

  getWardCards() {
    let cardInstance = this.db.object("Houses/" + this.selectedWard).valueChanges().subscribe(data => {
      cardInstance.unsubscribe();
      if (data != null) {
        let keyArray = Object.keys(data);
        for (let i = 0; i < keyArray.length; i++) {
          let lineNo = keyArray[i];
          let cardObj = data[lineNo];
          let cardKeyArray = Object.keys(cardObj);
          for (let j = 0; j < cardKeyArray.length; j++) {
            this.cardList.push(cardKeyArray[j]);
          }
        }
      }
    });
  }

  getScanCardData(cardNo: any, date: any) {
    return new Promise((resolve) => {
      let scanObj = {};
      let monthName = this.commonService.getCurrentMonthName(new Date(this.selectedDate).getMonth());
      let year = this.selectedDate.split("-")[0];
      let dbPath = "HousesCollectionInfo/" + this.selectedWard + "/" + year + "/" + monthName + "/" + date + "/" + cardNo + "/wasteCategory";
      let instance = this.db.object(dbPath).valueChanges().subscribe(data => {
        instance.unsubscribe();
        let wasteCategory = "";
        if (data != null) {
          wasteCategory = data.toString();
          scanObj = { cardNo: cardNo, date: date, wasteCategory: wasteCategory };
        }
        resolve(scanObj);
      });
    });
  }

  exportDateRangeExcel() {
    if (this.cardList.length == 0) {
      this.commonService.setAlertMessage("error", "No Card Found!!");
      return;
    }
    let dateFrom = $(this.txtDateFrom).val();
    let dateTo = $(this.txtDateTo).val();
    let dateRangeList = [];
    dateRangeList.push(dateFrom);
    $("#divLoader").show();
    this.getDatesFromDateRange(dateFrom, dateTo, dateRangeList);
  }

  getDatesFromDateRange(dateFrom: any, dateTo: any, dateRangeList: any) {
    if (dateFrom == dateTo) {
      let result = [];
      // Step 2: Build objects for each card
      this.cardList.forEach(cardNo => {
        const obj: any = { cardNo: cardNo };

        // Step 3: Add dynamic date columns
        dateRangeList.forEach(date => {
          obj[date] = ""; // empty initially, you can put scan status
        });

        result.push(obj);
      });
      const promises = [];
      for (let i = 0; i <= this.cardList.length; i++) {
        for (let j = 0; j < dateRangeList.length; j++) {
          promises.push(Promise.resolve(this.getScanCardData(this.cardList[i], dateRangeList[j])));
        }
      }

      Promise.all(promises).then((results) => {
        for (let i = 0; i < results.length; i++) {
          let cardNo = results[i]["cardNo"];
          let dat = results[i]["date"];
          let wasteCat = results[i]["wasteCategory"];
          let detail = result.find(item => item.cardNo == cardNo);
          if (detail != undefined) {
            detail[dat] = wasteCat;
          }
        }
        this.exportDateRangeScanCard(result, dateRangeList);
        $("#divLoader").hide();
      });

    }
    else {
      dateFrom = this.commonService.getNextDate(dateFrom, 1);
      dateRangeList.push(dateFrom);
      this.getDatesFromDateRange(dateFrom, dateTo, dateRangeList);
    }
  }

  exportDateRangeScanCard(list: any, datelist: any) {
    if (list.length > 0) {
      let htmlString = "<table>";
      htmlString += "<tr>";
      htmlString += "<td>";
      htmlString += "Card No.";
      htmlString += "</td>";
      for (let i = 0; i < datelist.length; i++) {
        htmlString += "<td t='s'>";
        htmlString += datelist[i].split("-")[2] + "-" + datelist[i].split("-")[1] + "-" + datelist[i].split("-")[0];
        htmlString += "</td>";
      }
      htmlString += "</tr>";
      for (let i = 0; i < list.length; i++) {
        htmlString += "<tr>";
        htmlString += "<td>";
        htmlString += list[i]["cardNo"];
        htmlString += "</td>";
        for (let j = 0; j < datelist.length; j++) {
          htmlString += "<td t='s'>";
          let dat = datelist[j];
          let detail = list.find(item => item.cardNo == list[i]["cardNo"]);
          if (detail != undefined) {
            let watCat = detail[dat];
            htmlString += watCat;
          }
          htmlString += "</td>";
        }
        htmlString += "</tr>";
      }

      htmlString += "</table>";
      let fileName = "Card Scan Report - Ward.xlsx";
      this.commonService.exportExcel(htmlString, fileName);
    }
  }

  openImageModal(content: any, imageUrl: string, rowData?: any) {
   this.selectedScanRow = rowData;
   this.modalService.open(content, { size: 'lg' });
    let windowHeight = $(window).height();
    let windowWidth = $(window).width();
    let height = 580;
    let width = 400;
    let marginTop = "0px";
    marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    $('div .modal-content').parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $('div .modal-content').css("height", height + "px").css("width", "" + width + "px");
    $('div .modal-dialog-centered').css("margin-top", "26px");

    this.selectedImage = imageUrl;
    console.log(imageUrl)
  }

  closeModel() {
    this.modalService.dismissAll();
  }

  exportWardScanTypeList() {
    if (this.wardScanedListFiltered.length > 0) {
      let htmlString = "";
      htmlString = "<table>";
      htmlString += "<tr>";
      htmlString += "<td>";
      htmlString += "Card No.";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Waste Category";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Time";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Scaned By";
      htmlString += "</td>";
      htmlString += "</tr>";
      for (let i = 0; i < this.wardScanedListFiltered.length; i++) {
        htmlString += "<tr>";
        htmlString += "<td t='s'>";
        htmlString += this.wardScanedListFiltered[i]["cardNo"];
        htmlString += "</td>";
        htmlString += "<td t='s'>";
        htmlString += this.wardScanedListFiltered[i]["wasteCategory"];
        htmlString += "</td>";
        htmlString += "<td t='s'>";
        htmlString += this.wardScanedListFiltered[i]["time"];
        htmlString += "</td>";
        htmlString += "<td t='s'>";
        htmlString += this.wardScanedListFiltered[i]["name"];
        htmlString += "</td>";
        htmlString += "</tr>";
      }
      htmlString += "</table>";
      let monthName = this.commonService.getCurrentMonthShortName(Number(this.selectedDate.split("-")[1]));
      let fileName = "Card Scan Report - Ward " + this.wardScanedListFiltered[0]["wardNo"] + " [" + this.selectedDate.split("-")[2] + " " + monthName + " " + this.selectedDate.split("-")[0] + "].xlsx";
      this.commonService.exportExcel(htmlString, fileName);
    }
  }

  SavePDF(type: any) {
    if (type == "detail") {
      this.generateDetailPdf();
    } else {
      this.generatePdf();
    }
  }

  generateDetailPdf() {
    this.tableData = [];
    if (this.wardScanedListFiltered.length > 0) {
      for (let i = 0; i < this.wardScanedListFiltered.length; i++) {
        let tableArray = [];
        tableArray.push(this.wardScanedListFiltered[i]["cardNo"]);
        if (this.isEcogram == "0") {
          tableArray.push(this.wardScanedListFiltered[i]["personName"]);
          tableArray.push(this.wardScanedListFiltered[i]["rfId"]);
        }
        else {
          tableArray.push(this.wardScanedListFiltered[i]["wasteCategory"]);
        }
        tableArray.push(this.wardScanedListFiltered[i]["time"]);
        tableArray.push(this.wardScanedListFiltered[i]["name"]);
        this.tableData.push(tableArray);
      }
      var pdf = new jsPDF();
      var pageWidth =
        pdf.internal.pageSize.width || pdf.internal.pageSize.getWidth();

      let monthName = this.commonService.getCurrentMonthShortName(Number(this.selectedDate.split("-")[1]));
      let title = " Card Scan Report - Ward " + this.wardScanedListFiltered[0]["wardNo"] + " [" + this.selectedDate.split("-")[2] + " " + monthName + " " + this.selectedDate.split("-")[0] + "]";

      pdf.text(title, pageWidth / 2, 8, { align: "center" });
      pdf.setFont("helvetica");
      pdf.setFontType("italic");
      pdf.setFontSize(5);
      pdf.setTextColor(99);

      (pdf as any).autoTable({
        head: this.isEcogram == "0" ? this.header : this.headerEcogram,
        body: this.tableData,
        theme: "grid",
      });

      // Open PDF document in browser's new tab
      pdf.output("dataurlnewwindow");

      // Download PDF doc
      let fileName = this.wardScaanedList[0]["wardNo"] + ".pdf";
      pdf.save(fileName);
    }
  }

  generatePdf() {
    this.tableData = [];
    if (this.wardDataList.length > 0) {
      for (let i = 0; i < this.wardDataList.length; i++) {
        let tableArray = [];
        tableArray.push(this.wardDataList[i]["wardNo"]);
        tableArray.push(this.wardDataList[i]["wardLength"]);
        tableArray.push(this.wardDataList[i]["wardCoveredLength"]);
        this.tableData.push(tableArray);
      }
      var pdf = new jsPDF();
      var pageWidth =
        pdf.internal.pageSize.width || pdf.internal.pageSize.getWidth();
      let monthName = this.commonService.getCurrentMonthShortName(Number(this.selectedDate.split("-")[1])
      );
      let title = " Card Scan Report  [" + this.selectedDate.split("-")[2] + " " + monthName + " " + this.selectedDate.split("-")[0] + "]";

      pdf.text(title, pageWidth / 2, 8, { align: "center" });
      pdf.setFont("helvetica");
      pdf.setFontType("italic");
      pdf.setFontSize(5);
      pdf.setTextColor(99);

      (pdf as any).autoTable({
        head: this.headerWard,
        body: this.tableData,
        theme: "grid",
      });

      // Open PDF document in browser's new tab
      pdf.output("dataurlnewwindow");

      // Download PDF doc
      let fileName = "CardScanReport.pdf";
      pdf.save(fileName);
    }
  }

  getWards() {
    this.wardList = [];
    this.getCircleSettings().then((circleSettings: any) => {
      this.commonService.getCityWiseWard().then((zoneList: any) => {
        this.wardList = JSON.parse(zoneList);
        this.setCircleList(circleSettings);
        this.onSubmit();
      });
    });
  }

  // Reads <city>/Defaults/CircleSettings.json. Resolves null when the file does not exist,
  // so the page keeps its default circle list.
  getCircleSettings() {
    return new Promise((resolve) => {
      const path = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FDefaults%2FCircleSettings.json?alt=media";
      let settingsInstance = this.httpService.get(path).subscribe(data => {
        settingsInstance.unsubscribe();
        resolve(data != null ? data : null);
      }, error => {
        resolve(null);
      });
    });
  }

  // With settings: show only circles that are active and enabled for this page.
  // Without settings: keep the default circles (Circle1, and Circle2, Circle3 for sikar).
  setCircleList(circleSettings: any) {
    this.circleList = [];
    if (circleSettings != null) {
      let circles = circleSettings["Circles"] != null ? circleSettings["Circles"] : {};
      let pageCircles = (circleSettings["Pages"] != null && circleSettings["Pages"][this.settingsPageName] != null) ? circleSettings["Pages"][this.settingsPageName] : {};
      let keyArray = Object.keys(circles);
      for (let i = 0; i < keyArray.length; i++) {
        let circleKey = keyArray[i];
        let circleDetail = circles[circleKey];
        if (circleDetail != null && circleDetail["isActive"] == true && pageCircles[circleKey] == true) {
          let circleName = (circleDetail["name"] != null && circleDetail["name"].toString().trim() != "") ? circleDetail["name"] : circleKey;
          this.circleList.push({ key: circleKey, name: circleName });
        }
      }
    }
    else {
      this.circleList.push({ key: "Circle1", name: "Circle1" });
      if (this.cityName == "sikar") {
        let sikarCircles = ["Circle2", "Circle3"];
        for (let i = 0; i < sikarCircles.length; i++) {
          this.circleList.push({ key: sikarCircles[i], name: sikarCircles[i] });
        }
      }
    }
    // Sort by circle key with numeric order: Circle1, Circle2 ... Circle10, then non-numbered keys like Others.
    this.circleList.sort((a, b) => a.key.toString().localeCompare(b.key.toString(), undefined, { numeric: true, sensitivity: "base" }));
    this.selectedCircle = this.circleList.length > 0 ? this.circleList[0]["key"] : "";
    if (this.circleList.length == 0) {
      this.commonService.setAlertMessage("error", "No circle is enabled for this page!!!");
    }
  }

  changeCircleSelection(filterVal: any) {
    this.selectedCircle = filterVal;
    this.isFirst = true;
    this.clearList();
    this.clearScanCardDetail();
    this.onSubmit();
  }

  onSubmit() {
    this.wardDataList = [];
    let circleWardList = this.wardList.filter((item) => item.circle == this.selectedCircle);
    if (circleWardList.length > 0) {
      for (let i = 0; i < circleWardList.length; i++) {
        this.wardDataList.push({
          wardNo: circleWardList[i]["wardNo"],
          houses: 0,
          scanned: 0,
          wardLength: 0,
          wardCoveredLength: 0,
          workPer: 0,
        });
      }
      this.getWardLength();
      //this.getHouseSummary();
    }
  }

  clearList() {
    for (let i = 0; i < this.wardDataList.length; i++) {
      this.wardDataList[i]["houses"] = 0;
      this.wardDataList[i]["scanned"] = 0;
      this.wardDataList[i]["wardLength"] = 0;
      this.wardDataList[i]["wardCoveredLength"] = 0;
      this.wardDataList[i]["workPer"] = 0;
    }
  }

  getWardLength() {
    if (this.wardDataList.length > 0) {

      for (let i = 0; i < this.wardDataList.length; i++) {
        this.commonService.getWardLine(this.wardDataList[i]["wardNo"], this.selectedDate).then((linesData: any) => {
          let wardLinesDataObj = JSON.parse(linesData);
          let wardLength = (parseFloat(wardLinesDataObj["totalWardLength"]) / 1000).toFixed(2);
          this.wardDataList[i]["wardLength"] = Number(wardLength);
          this.getCoveredLength(i, this.wardDataList[i]["wardNo"]);
        });
      }
    }
  }

  getCoveredLength(index: any, wardNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getCoveredLength");
    let monthName = this.commonService.getCurrentMonthName(new Date(this.selectedDate).getMonth());
    let year = this.selectedDate.split("-")[0];
    let dbPath = "WasteCollectionInfo/" + wardNo + "/" + year + "/" + monthName + "/" + this.selectedDate + "/LineStatus";
    let instance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      instance.unsubscribe();
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getCoveredLength", data);
        let length = 0;
        let keyArray = Object.keys(data);
        for (let i = 0; i < keyArray.length; i++) {
          if (data[keyArray[i]]["Status"] == "LineCompleted") {
            if (data[keyArray[i]]["line-distance"] != null) {
              length += Number(data[keyArray[i]]["line-distance"]);
            }
          }
        }
        let wardCoveredLength = (parseFloat(length.toString()) / 1000).toFixed(2);
        this.wardDataList[index]["wardCoveredLength"] =
          Number(wardCoveredLength);
        let wardLength = this.wardDataList[index]["wardLength"];
        let workPercentage = (Number(wardCoveredLength) / wardLength) * 100;
        this.wardDataList[index]["workPer"] = workPercentage.toFixed(0) + "%";
      }
    });
  }

  getHouseSummary() {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getHouseSummary");
    if (this.wardDataList.length > 0) {
      for (let i = 0; i < this.wardDataList.length; i++) {
        let dbPath = "Houses/" + this.wardDataList[i]["wardNo"] + "/totalHouse";
        let totalHouseInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
          totalHouseInstance.unsubscribe();
          if (data != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getHouseSummary", data);
            this.wardDataList[i]["houses"] = Number(data);
            this.getSacnedHouses(i, this.wardDataList[i]["wardNo"]);
          }
        });
        if (i == 0) {
          this.getScanDetail(this.wardDataList[i]["wardNo"], i);
          setTimeout(() => {
            $("#tr0").addClass("active");
          }, 600);
        }
      }
    }
  }

  setActiveClass(index: any) {
    for (let i = 0; i < this.wardDataList.length; i++) {
      let id = "tr" + i;
      let element = <HTMLElement>document.getElementById(id);
      let className = element.className;
      if (className != null) {
        $("#tr" + i).removeClass(className);
      }
      if (i == index) {
        $("#tr" + i).addClass("active");
      }
    }
  }

  getSacnedHouses(index: any, wardNo: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getSacnedHouses");
    let monthName = this.commonService.getCurrentMonthName(new Date(this.selectedDate).getMonth());
    let year = this.selectedDate.split("-")[0];
    let dbPath = "HousesCollectionInfo/" + wardNo + "/" + year + "/" + monthName + "/" + this.selectedDate + "/totalScanned";
    let totalHouseInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      totalHouseInstance.unsubscribe();
      if (data != null) {
        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getSacnedHouses", data);
        this.wardDataList[index]["scanned"] = Number(data);
      } else {
        this.wardDataList[index]["scanned"] = 0;
      }
    });
  }

  setDate(filterVal: any, type: string) {
    this.clearList();
    this.clearScanCardDetail();
    this.commonService.setDate(this.selectedDate, filterVal, type).then((newDate: any) => {
      $("#txtDate").val(newDate);
      if (newDate != this.selectedDate) {
        this.selectedDate = newDate;
        this.showLoder();
        this.getWardLength();
      }
      else {
        this.commonService.setAlertMessage("error", "Date can not be more than today date!!!");
      }
    });
  }

  getFilterScanData(value: any) {
    if (value == "0") {
      this.wardScanedListFiltered = this.wardScaanedList;
    }
    else {
      this.wardScanedListFiltered = this.wardScaanedList.filter(item => item.wasteCategory == value);
    }
    this.totalScanedCards = this.wardScanedListFiltered.length;

  }

  // Dropdown ko loaded scan data se banate hain: jo wasteCategory values actual
  // data mein aayi, sirf wahi filter options dikhein (bharatpur/devtest/itarsi/vidisha ke liye).
  buildWasteCategoryList() {
    if (this.cityName != "bharatpur" && this.cityName != "devtest" && this.cityName != "itarsi" && this.cityName != "vidisha") {
      return;
    }
    let list = [];
    for (let i = 0; i < this.wardScaanedList.length; i++) {
      let cat = this.wardScaanedList[i]["wasteCategory"];
      if (cat != undefined && cat != null && cat.toString().trim() != "") {
        if (list.findIndex(item => item.category == cat) === -1) {
          list.push({ category: cat });
        }
      }
    }
    this.wasteCategoryList = list;
  }

  // URL ko preload karke check karte hain ki image actually storage mein hai ya nahi.
  // row.image tabhi set hota hai jab image load ho jaye, warna khaali rehta hai —
  // isse "no image" waale case mein eye-icon hidden rehta hai.
  verifyImageExists(row: any, url: string) {
    if (!url) {
      return;
    }
    let img = new Image();
    img.onload = () => { row.image = url; };
    img.onerror = () => { row.image = ""; };
    img.src = url;
  }

  clearScanCardDetail() {
    this.wardScaanedList = [];
    this.wardScanedListFiltered = [];
    this.totalScanedCards = 0;
    this.selectedScanRow = null;
  }

  getScanDetail(wardNo: any, index: any) {
    this.besuh.saveBackEndFunctionCallingHistory(this.serviceName, "getScanDetail");
    this.showLoder();
    this.selectedWard = wardNo;
    this.cardList = [];
    this.clearScanCardDetail();
    if (this.isFirst == false) {
      this.setActiveClass(index);
    } else {
      this.isFirst = false;
    }
    let monthName = this.commonService.getCurrentMonthName(
      new Date(this.selectedDate).getMonth()
    );
    let year = this.selectedDate.split("-")[0];

    let dbPath = "HousesCollectionInfo/" + wardNo + "/" + year + "/" + monthName + "/" + this.selectedDate;

    let scannedHouseInstance = this.db.object(dbPath).valueChanges().subscribe((data) => {
      scannedHouseInstance.unsubscribe();
      console.log(data)
      if (data != null) {

        this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getScanDetail", data);
        let employeePath = "WasteCollectionInfo/" + wardNo + "/" + year + "/" + monthName + "/" + this.selectedDate + "/WorkerDetails/helperName";
        if (this.cityName == "ecogram") {
          employeePath = "WasteCollectionInfo/" + wardNo + "/" + year + "/" + monthName + "/" + this.selectedDate + "/WorkerDetails/driverName";
        }

        let employeeInstance = this.db.object(employeePath).valueChanges().subscribe((empData) => {
          employeeInstance.unsubscribe();
          if (empData != null) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getScanDetail", empData);
            let name = empData.split(',')[empData.split(',').length - 1];

            let keyArray = Object.keys(data).filter(key => key !== 'recentScanned' && key !== 'totalScanned' && key !== 'ImagesData' && key !== 'totalActualScanned');
            if (keyArray.length > 0) {
              for (let i = 0; i < keyArray.length; i++) {
                let cardNo = keyArray[i];
                let cardNumber = "";

                let cardNoList = cardNo.split("~");
                if (cardNoList.length > 1) {
                  for (let p = 0; p < cardNoList.length; p++) {
                    if (p == 0) {
                      cardNumber = cardNoList[p];
                    }
                    else {
                      cardNumber = cardNumber + "." + cardNoList[p];
                    }
                  }
                }
                else {
                  cardNumber = cardNo;
                }
                let scanTime = data[cardNo]["scanTime"].split(":")[0] + ":" + data[cardNo]["scanTime"].split(":")[1];
                let date = Number(new Date(this.selectedDate + " " + scanTime).getTime()) / 10000;
                // =======================================================
                // CASE 1: EXTERNAL USER
                // Rule:
                // - scanBy ka koi check NAHI
                // - jo data aata hai, wahi show hoga
                // =======================================================
                if (this.userType == "External User") {

                  // -------- Ecogram City --------
                  if (this.isEcogram == "1") {

                    let wasteCategory = "";
                    let wastePhoto = "";
                    if (data[cardNo]["wasteCategory"] != undefined) {
                      wasteCategory = data[cardNo]["wasteCategory"];
                      if (this.wastePhotoCategories.indexOf(wasteCategory) !== -1) {
                        wastePhoto = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FScanCardImages%2F" + wardNo + "%2F" + year + "%2F" + monthName + "%2F" + this.selectedDate + "%2F" + cardNumber + ".jpg?alt=media";;
                      }
                    }

                    // ✅ Direct push (NO scanBy filter)
                    let scanRow = {
                      wardNo: wardNo,
                      cardNo: cardNumber,
                      time: scanTime,
                      name: name,
                      rfId: "",
                      personName: "",
                      sno: Number(date),
                      wasteCategory: wasteCategory,
                      // No Waste ke alawa baaki categories purane tareeke se seedhe URL (koi check nahi).
                      image: wasteCategory == "No Waste" ? "" : wastePhoto,
                    };
                    this.wardScaanedList.push(scanRow);
                    // Sirf No Waste ke liye verify karo ki image storage mein hai ya nahi.
                    if (wasteCategory == "No Waste") {
                      this.verifyImageExists(scanRow, wastePhoto);
                    }

                    // Sorting latest first
                    this.wardScaanedList = this.wardScaanedList.sort((a, b) =>
                      Number(b.sno) < Number(a.sno) ? 1 : -1
                    );
                    this.wardScanedListFiltered = this.wardScaanedList;
                    this.totalScanedCards = this.wardScanedListFiltered.length;

                  }
                  // -------- Non-Ecogram City --------
                  else {

                    // Card → Ward mapping
                    let dbPath = "CardWardMapping/" + cardNo;
                    let mapInstance = this.db.object(dbPath).valueChanges().subscribe((mapData) => {
                      mapInstance.unsubscribe();

                      if (mapData != null) {
                        let line = mapData["line"];
                        let ward = mapData["ward"];

                        // Fetch house details
                        dbPath = "Houses/" + ward + "/" + line + "/" + cardNo;
                        let houseInstance = this.db.object(dbPath).valueChanges().subscribe((houseData) => {
                          houseInstance.unsubscribe();

                          if (houseData != null) {
                            const notAllowAutoScan = houseData['notAllowAutoScan'] == 'yes';

                            // ✅ Skip auto-scan restricted houses only
                            if (!notAllowAutoScan) {

                              this.wardScaanedList.push({
                                wardNo: wardNo,
                                cardNo: cardNumber,
                                time: scanTime,
                                name: name,
                                rfId: houseData["rfid"],
                                personName: houseData["name"],
                                sno: Number(date),
                                wasteCategory: "",
                              });

                              this.wardScaanedList = this.wardScaanedList.sort((a, b) =>
                                Number(b.sno) < Number(a.sno) ? 1 : -1
                              );
                              this.wardScanedListFiltered = this.wardScaanedList;
                              this.totalScanedCards = this.wardScanedListFiltered.length;
                            }
                          }
                        });
                      }
                    });
                  }
                }

                // =======================================================
                // CASE 2: INTERNAL USER
                // Rule:
                // - scanBy = "-1" EXCLUDE karna hai
                // =======================================================
                else {

                  // ❌ Exclude auto / invalid scans
                  if (data[cardNo]["scanBy"] != "-1") {

                    // -------- Ecogram City --------
                    if (this.isEcogram == "1") {

                      let wasteCategory = "";
                      let wastePhoto = "";
                      if (data[cardNo]["wasteCategory"] != undefined) {
                        wasteCategory = data[cardNo]["wasteCategory"];
                        if (this.wastePhotoCategories.indexOf(wasteCategory) !== -1) {
                          wastePhoto = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FScanCardImages%2F" + wardNo + "%2F" + year + "%2F" + monthName + "%2F" + this.selectedDate + "%2F" + cardNumber + ".jpg?alt=media";;
                        }
                      }

                      let scanRow = {
                        wardNo: wardNo,
                        cardNo: cardNumber,
                        time: scanTime,
                        name: name,
                        rfId: "",
                        personName: "",
                        sno: Number(date),
                        wasteCategory: wasteCategory,
                        // No Waste ke alawa baaki categories purane tareeke se seedhe URL (koi check nahi).
                        image: wasteCategory == "No Waste" ? "" : wastePhoto,
                      };
                      this.wardScaanedList.push(scanRow);
                      // Sirf No Waste ke liye verify karo ki image storage mein hai ya nahi.
                      if (wasteCategory == "No Waste") {
                        this.verifyImageExists(scanRow, wastePhoto);
                      }

                      this.wardScaanedList = this.wardScaanedList.sort((a, b) =>
                        Number(b.sno) < Number(a.sno) ? 1 : -1
                      );
                      this.wardScanedListFiltered = this.wardScaanedList;
                      this.totalScanedCards = this.wardScanedListFiltered.length;

                    }
                    // -------- Non-Ecogram City --------
                    else {

                      let dbPath = "CardWardMapping/" + cardNo;
                      let mapInstance = this.db.object(dbPath).valueChanges().subscribe((mapData) => {
                        mapInstance.unsubscribe();

                        if (mapData != null) {
                          let line = mapData["line"];
                          let ward = mapData["ward"];

                          dbPath = "Houses/" + ward + "/" + line + "/" + cardNo;
                          let houseInstance = this.db.object(dbPath).valueChanges().subscribe((houseData) => {
                            houseInstance.unsubscribe();

                            if (houseData != null) {
                              const notAllowAutoScan = houseData['notAllowAutoScan'] == 'yes';

                              // ✅ Valid manual scans only
                              if (!notAllowAutoScan) {

                                this.wardScaanedList.push({
                                  wardNo: wardNo,
                                  cardNo: cardNumber,
                                  time: scanTime,
                                  name: name,
                                  rfId: houseData["rfid"],
                                  personName: houseData["name"],
                                  sno: Number(date),
                                });

                                this.wardScaanedList = this.wardScaanedList.sort((a, b) =>
                                  Number(b.sno) < Number(a.sno) ? 1 : -1
                                );
                                this.wardScanedListFiltered = this.wardScaanedList;
                                this.totalScanedCards = this.wardScanedListFiltered.length;
                              }
                            }
                          });
                        }
                      });
                    }
                  }
                }
              }
            }

            this.buildWasteCategoryList();

          }
        });
      }
    });
  }
}
