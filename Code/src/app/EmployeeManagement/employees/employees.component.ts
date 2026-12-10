import { Component, OnInit } from '@angular/core';
import { FirebaseService } from "../../firebase.service";
import { CommonService } from '../../services/common/common.service';
import { HttpClient } from "@angular/common/http";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { BackEndServiceUsesHistoryService } from '../../services/common/back-end-service-uses-history.service';
import { ExternalEmployeeService } from '../../services/common/external-employee.service';

@Component({
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export class EmployeesComponent implements OnInit {

  constructor(public fs: FirebaseService, private besuh: BackEndServiceUsesHistoryService, private modalService: NgbModal, private commonService: CommonService, public httpService: HttpClient, private externalEmployeeService: ExternalEmployeeService) { }
  db: any;
  canSync = false;
  lastSyncAt: any = "";
  branchEnabled = false;
  cityName: any;
  designationList: any[] = [];
  designationUpdateList: any[];
  allEmployeeList: any[] = [];
  employeeList: any[] = [];
  fireStorePath: any;
  ddlDesignation = "#ddlDesignation";
  ddlDesignationUpdate = "#ddlDesignationUpdate";
  ddlSalaryTypeUpdate = "#ddlSalaryTypeUpdate";
  ddlUser = "#ddlUser";
  empID = "#empID";
  spStatus = "#spStatus";
  empIDActive = "#empIDActive";
  empStatus = "#empStatus";
  confirmTitle = "#confirmTitle";
  divLoader = "#divLoader";
  txtName = "#txtName";
  txtDesignationReason = "#txtDesignationReason";
  txtStatusReason = "#txtStatusReason";
  accountList: any[] = [];
  serviceName = "employees";

  departmentList: any[] = [];
  departmentUpdateList: any[] = [];
  ddlDepartment = "#ddlDepartment";
  ddlDepartmentUpdate: any;

  employeeCountSummary: employeeCountSummary = {
    active: 0
  };

  ngOnInit() {
    this.cityName = localStorage.getItem("cityName");
    this.commonService.chkUserPageAccess(window.location.href, this.cityName);
    this.setDefault();
  }

  setDefault = async () => {
    this.db = this.fs.getDatabaseByCity(this.cityName);
    this.fireStorePath = this.commonService.fireStoragePath;
    $(this.ddlDesignation).val("all");
    $(this.ddlUser).val("active");
    this.designationUpdateList = JSON.parse(localStorage.getItem("designation"));
    this.departmentUpdateList = JSON.parse(localStorage.getItem("department"));
    this.canSync = this.externalEmployeeService.canSync();
    if (this.canSync) {
      this.externalEmployeeService.getLastSyncAt(this.cityName).then(value => { this.lastSyncAt = value || ""; });
    }
    this.branchEnabled = await this.externalEmployeeService.isEnabled(this.cityName);
    this.getEmployeesNew();
  }

  /* Database and empId to use for an employee (employees of other cities live in their home city's database) */
  getEmployeeDb(empId: any) {
    return this.externalEmployeeService.getEmployeeDb(empId, this.db);
  }

  getDbEmpId(empId: any) {
    return this.externalEmployeeService.toSourceEmpId(empId);
  }

  /* Employees of other cities whose branch is this city */
  async getExternalEmployees() {
    let mappedList = await this.externalEmployeeService.getMappedEmployees(this.cityName);
    if (mappedList.length == 0) {
      return [];
    }
    let results: any[] = await Promise.all(mappedList.map(item => this.getEmployeeDetail(item.empId, this.externalEmployeeService.getCityDb(item.homeCity))));
    let list: any[] = [];
    results.forEach((item, index) => {
      if (item["status"] != "success") {
        return;
      }
      let data = item["data"];
      data.homeCity = mappedList[index].homeCity;
      data.sourceEmpId = data.empId;
      data.empId = this.externalEmployeeService.toKey(data.homeCity, data.empId);
      data.isExternal = true;
      list.push(data);
    });
    return list;
  }

  syncExternalEmployees() {
    if (!this.canSync) {
      return;
    }
    $(this.divLoader).show();
    this.externalEmployeeService.syncMapping(this.cityName, this.commonService.getTodayDateTime()).then((response: any) => {
      if (response.status == "success") {
        this.lastSyncAt = response.lastSyncAt;
        this.commonService.setAlertMessage("success", response.message);
        this.getEmployeesNew();
      }
      else {
        this.commonService.setAlertMessage("error", response.message);
        $(this.divLoader).hide();
      }
    }).catch(() => {
      this.commonService.setAlertMessage("error", "Sync failed !!!");
      $(this.divLoader).hide();
    });
  }

  getEmployeesNew() {
    $(this.divLoader).show();
    this.allEmployeeList = [];
    this.designationList = [];
    this.employeeList = [];
    let dbPath = "Employees/lastEmpId";
    let lastEmpIdInstance = this.db.object(dbPath).valueChanges().subscribe(data => {
      lastEmpIdInstance.unsubscribe();
      if (data != null) {
        let i = 100;
        let lastEmpId = Number(data);
        const promises = [];
        for (let i = 100; i <= lastEmpId; i++) {
          promises.push(Promise.resolve(this.getEmployeeDetail(i)));
        }

        Promise.all(promises).then(async (results) => {
          let merged = [];
          for (let i = 0; i < results.length; i++) {
            if (results[i]["status"] == "success") {
              merged = merged.concat(results[i]["data"]);
            }
          }
          let externalList = await this.getExternalEmployees();
          this.allEmployeeList = merged.concat(externalList);
          this.getDepartments();
          this.filterData();
          this.saveJSONData();
          $(this.divLoader).hide();
        });
      }
      else {
        this.commonService.setAlertMessage("error", "No record found !!!");
        $(this.divLoader).hide();
      }
    });
  }

  getEmployeeDetail(empId: any, db: any = this.db) {
    return new Promise((resolve) => {
      let employeeData = {};
      let dbPath = "Employees/" + empId + "/GeneralDetails";
      let employeeDetailInstance = db.object(dbPath).valueChanges().subscribe(
        employeeDetail => {
          employeeDetailInstance.unsubscribe();
          // Working Branch enabled: an employee working in another city is shown in that city only
          if (employeeDetail && db === this.db && this.branchEnabled && this.externalEmployeeService.isWorkingElsewhere(employeeDetail["branch"], this.cityName)) {
            resolve({ status: "fail", data: employeeData });
            return;
          }
          if (employeeDetail) {
            this.besuh.saveBackEndFunctionDataUsesHistory(this.serviceName, "getEmployeeDetail", employeeDetail);
            let designation = "";
            let empType = 1;
            if (this.designationUpdateList.length > 0) {
              let detail = this.designationUpdateList.find(item =>Number(item.designationId) ==Number(employeeDetail["designationId"]));
              if (detail != undefined) {
                designation = detail.designation;
                if (detail.designation == "Transportation Executive") {
                  designation = "Driver";
                  empType = 2;
                }
                else if (detail.designation == "Service Executive") {
                  designation = "Helper";
                  empType = 2;
                }
                else {
                  designation = detail.designation;
                }
              }
            }
            let mobile = "";
            if (employeeDetail["mobile"] != null) {
              mobile = employeeDetail["mobile"];
            }
            let salaryType = "salaried";
            if (employeeDetail["salaryType"] != null) {
              salaryType = employeeDetail["salaryType"];
            }
            let department = "";
            if (this.departmentUpdateList.length > 0) {
              let detail = this.departmentUpdateList.find(item => item.id == employeeDetail["departmentId"]);
              if (detail != undefined) {
                department = detail.name;
              }
            }
            employeeData = { empId: empId.toString(), empCode: employeeDetail["empCode"], name: employeeDetail["name"], designationId: employeeDetail["designationId"], designation: designation, status: employeeDetail["status"], empType: empType, mobile: mobile, salaryType: salaryType, departmentId: employeeDetail['departmentId'].toString(), department: department };
            resolve({ status: "success", data: employeeData });
          }
          else {
            resolve({ status: "fail", data: employeeData });
          }
        }
      );
    });
  }


  saveJSONData() {
    let path = "/";
    const obj = {};
    for (let i = 0; i < this.allEmployeeList.length; i++) {
      // The file is this city's own employees, other cities' ones are not saved in it
      if (this.allEmployeeList[i]["isExternal"]) {
        continue;
      }
      const data = {
        designationId: this.allEmployeeList[i]["designationId"],
        empCode: this.allEmployeeList[i]["empCode"],
        name: this.allEmployeeList[i]["name"],
        designation: this.allEmployeeList[i]["designation"],
        status: this.allEmployeeList[i]["status"],
        empType: this.allEmployeeList[i]["empType"],
        salaryType: this.allEmployeeList[i]["salaryType"],
        mobile: this.allEmployeeList[i]["mobile"],
        department: this.allEmployeeList[i]["department"],
        departmentId: this.allEmployeeList[i]["departmentId"]

      }
      obj[this.allEmployeeList[i]["empId"]] = { GeneralDetails: data };
    }
    this.commonService.saveJsonFile(obj, "Employees.json", path);
    $(this.divLoader).hide();
  }

  getDepartments() {
    this.designationList = [];
    this.departmentList = []
    $(this.ddlDepartment).val('all');

    let list = this.allEmployeeList.map(item => item.department).filter((value, index, self) => self.indexOf(value) === index);
    for (let i = 0; i < list.length; i++) {
      this.departmentList.push({ department: list[i] });

      this.departmentList = this.commonService.transformNumeric(this.departmentList, "department");
    }
  }
  getDesignations() {
    let selectedDepartment = $(this.ddlDepartment).val();
    this.designationList = [];
    $(this.ddlDesignation).val('all');

    // let list = this.allEmployeeList.map(item => ({designationId:item.designationId,designation: item.designation,department: item.department})).filter((value, index, self) => self.indexOf(value) === index);
    let list = this.allEmployeeList.filter(item => item.department === selectedDepartment).filter((value, index, self) =>
      index === self.findIndex((t) => (t.designation === value.designation && t.department === value.department))).map(item => item.designation);

    for (let i = 0; i < list.length; i++) {
      this.designationList.push({ designation: list[i] });
      this.designationList = this.commonService.transformNumeric(this.designationList, "designation");
    }
    this.filterData()
  }

  filterData() {
    let name = $(this.txtName).val();
    name = name.toString().toUpperCase();
    let status = $(this.ddlUser).val();
    let designationFilterVal = $(this.ddlDesignation).val();
    this.showAccountDetail(status, designationFilterVal, name);
  }

  showAccountDetail(status: any, designation: any, name: any) {
    this.employeeList = this.allEmployeeList;
    if (status == "all") {
      this.employeeList = this.allEmployeeList.filter(item => item.name.toString().toUpperCase().includes(name) || item.empCode.includes(name));
      // this.employeeCountSummary.active = this.employeeList.length;
      $(this.spStatus).html("All");
    }
    else if (status == "active") {
      this.employeeList = this.allEmployeeList.filter(item => item.status == "1" && (item.name.toString().toUpperCase().includes(name) || item.empCode.includes(name)));
      $(this.spStatus).html("Active");
      // this.employeeCountSummary.active = this.employeeList.length;
    }
    else {
      this.employeeList = this.allEmployeeList.filter(item => item.status != "1" && (item.name.toString().toUpperCase().includes(name) || item.empCode.includes(name)));
      $(this.spStatus).html("In-Active");
      // this.employeeCountSummary.active = this.employeeList.length;
    }
    if ($(this.ddlDepartment).val() !== 'all') {
      this.employeeList = this.employeeList.filter(item => item.department == $(this.ddlDepartment).val() && (item.name.toString().toUpperCase().includes(name) || item.empCode.includes(name)));
    }
    if (designation != "all") {
      this.employeeList = this.employeeList.filter(item => item.designation == designation && (item.name.toString().toUpperCase().includes(name) || item.empCode.includes(name)));
    }
    this.employeeCountSummary.active = this.employeeList.length;
    $(this.divLoader).hide();
  }

  updateEmployeeStatus() {
    let reason = String($(this.txtStatusReason).val() || "").trim();
    if (reason == "") {
      this.commonService.setAlertMessage("error", "Please enter reason !!!");
      return;
    }
    $(this.divLoader).show();
    setTimeout(() => {
      $(this.divLoader).hide();
    }, 3000);
    let empId = $(this.empIDActive).val();
    let status = $(this.empStatus).val();

    let empDetail = this.allEmployeeList.find(item => item.empId == empId);
    if (empDetail != undefined) {
      if (empDetail.status != status) {
        this.saveEmployeeDetailUpdateHistory(empId, [{ field: "status", preValue: empDetail.status, currentValue: status }], reason);
      }
      empDetail.status = status;
    }
    this.filterData();
    this.employeeCountSummary.active = this.allEmployeeList.filter(item => item.status == "1").length;
    this.updateStatusInDatabase(empId, status);
    this.saveJSONData();
    this.commonService.setAlertMessage("success", "Employee status updated successfully !!!");
  }

  updateStatusInDatabase(empId: any, status: any) {
    let dbPath = "Employees/" + this.getDbEmpId(empId) + "/GeneralDetails/";
    this.getEmployeeDb(empId).object(dbPath).update({ status: status });
    this.closeModel();
  }

  updateDesignation() {
    $(this.divLoader).show();
    setTimeout(() => {
      $(this.divLoader).hide();
    }, 3000);
    let empId = $(this.empID).val();
    let designationId = $(this.ddlDesignationUpdate).val();
    if (!designationId) {
      this.commonService.setAlertMessage("error", "Please select a designation !!!");
      $(this.divLoader).hide();
      return;
    }
    let reason = String($(this.txtDesignationReason).val() || "").trim();
    if (reason == "") {
      this.commonService.setAlertMessage("error", "Please enter reason !!!");
      $(this.divLoader).hide();
      return;
    }
    let salaryType = $(this.ddlSalaryTypeUpdate).val();
    let empDetail = this.allEmployeeList.find(item => item.empId == empId);
    if (empDetail != undefined) {
      const changes = [];
      if (String(empDetail.departmentId) != String(this.ddlDepartmentUpdate)) {
        changes.push({ field: "departmentId", preValue: empDetail.departmentId, currentValue: this.ddlDepartmentUpdate });
      }
      if (String(empDetail.designationId) != String(designationId)) {
        changes.push({ field: "designationId", preValue: empDetail.designationId, currentValue: designationId.toString() });
      }
      if (empDetail.salaryType != salaryType) {
        changes.push({ field: "salaryType", preValue: empDetail.salaryType, currentValue: salaryType });
      }
      this.saveEmployeeDetailUpdateHistory(empId, changes, reason);
      empDetail.designationId = designationId;
      empDetail.salaryType = salaryType;
      let empType = 1;
      if (designationId == "5") {
        empDetail.designation = "Driver";
        empDetail.empType = 2;
        empType = 2;
      }
      else if (designationId == "6") {
        empDetail.designation = "Helper";
        empDetail.empType = 2;
        empType = 2;
      }
      else {
        let detail = this.designationUpdateList.find(item => item.designationId == designationId);
        if (detail != undefined) {
          empDetail.designation = detail.designation;
          empDetail.empType = 1;
        }
      }
      empDetail.departmentId = this.ddlDepartmentUpdate;
      let departmentDeatil = this.departmentUpdateList.find(item => item.id == this.ddlDepartmentUpdate);
      if (departmentDeatil) {
        empDetail.department = departmentDeatil.name;
      }
      this.updateDesignationInDatabase(empId, designationId, salaryType);
    }
    this.getDepartments();
    this.filterData();
    this.saveJSONData();
    this.closeModel();
    this.commonService.setAlertMessage("success", "Employee designation updated successfully !!!");
  }

  saveEmployeeDetailUpdateHistory(empId: any, changes: any[], reason: any) {
    if (changes.length == 0) {
      return;
    }
    let db = this.getEmployeeDb(empId);
    let historyPath = "EmployeeDetailUpdateHistory/" + this.getDbEmpId(empId);
    let lastKeyInstance = db.object(historyPath + "/lastKey").valueChanges().subscribe((lastKeyData: any) => {
      lastKeyInstance.unsubscribe();
      let lastKey = lastKeyData != null ? Number(lastKeyData) : 0;
      const userId = localStorage.getItem("userID");
      const time = this.commonService.getTodayDateTime();
      const data: any = {};
      for (let i = 0; i < changes.length; i++) {
        lastKey++;
        data[lastKey] = {
          field: changes[i].field,
          preValue: changes[i].preValue != null ? changes[i].preValue : "",
          currentValue: changes[i].currentValue != null ? changes[i].currentValue : "",
          reason: reason,
          _by: userId,
          _at: time
        };
      }
      data["lastKey"] = lastKey;
      db.object(historyPath).update(data);
    });
  }

  updateDesignationInDatabase(empId: any, designationId: any, salaryType: any) {
    let db = this.getEmployeeDb(empId);
    let dbEmpId = this.getDbEmpId(empId);
    let dbPath = "Employees/" + dbEmpId + "/GeneralDetails/";
    db.object(dbPath).update({ designationId: designationId.toString(), salaryType: salaryType, departmentId: this.ddlDepartmentUpdate });
    this.closeModel();
  }

  openModel(content: any, id: any, type: any) {
    let userDetail = this.allEmployeeList.find((item) => item.empId == id);
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 190;
    let width = 420;
    if (type == "designation") {
      height = 390;
    }
    else {
      height = 250;
    }
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", "26px");
    if (type == "designation") {
      $(this.empID).val(id);
      if (userDetail != undefined) {
        if (userDetail.designation != null) {
          setTimeout(() => {
            $(this.ddlDesignationUpdate).val(userDetail.designationId);
            $(this.ddlSalaryTypeUpdate).val(userDetail.salaryType);
            this.ddlDepartmentUpdate = userDetail.departmentId

          }, 100);
        }
      }
    }
    else {
      $(this.empIDActive).val(id);
      if (type == "active") {
        $(this.confirmTitle).html("Do you want to in-active employee?");
        $(this.empStatus).val("2");

      }
      else {
        $(this.confirmTitle).html("Do you want to active employee?");
        $(this.empStatus).val("1");
      }
    }
  }

  closeModel() {
    this.modalService.dismissAll();
  }

  exportEmployee() {
    if (this.employeeList.length > 0) {
      let htmlString = "";
      htmlString = "<table>";
      htmlString += "<tr>";
      htmlString += "<td>";
      htmlString += "Employee ID";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Name";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Mobile";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Department";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Designation";
      htmlString += "</td>";
      htmlString += "<td>";
      htmlString += "Status";
      htmlString += "</td>";
      htmlString += "</tr>";
      for (let i = 0; i < this.employeeList.length; i++) {
        htmlString += "<tr>";
        htmlString += "<td>";
        htmlString += this.employeeList[i]["empCode"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.employeeList[i]["name"];
        htmlString += "</td>";
        htmlString += "<td t='s'>";
        htmlString += this.employeeList[i]["mobile"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.employeeList[i]["department"];
        htmlString += "</td>";
        htmlString += "<td>";
        htmlString += this.employeeList[i]["designation"];
        htmlString += "</td>";
        htmlString += "<td>";
        if (this.employeeList[i]["status"] == "1") {
          htmlString += "Active";
        }
        else {
          htmlString += "In-Active";
        }
        htmlString += "</td>";
        htmlString += "</tr>";
      }
      htmlString += "<table>";
      let fileName = "Employee [" + this.commonService.getFireStoreCity() + "].xlsx";
      this.commonService.exportExcel(htmlString, fileName);
      $(this.divLoader).hide();
    }
  }

  resetDesignationField = () => {
    $(this.ddlDesignationUpdate).val('');
  }

}


export class employeeCountSummary {
  active: number
}

