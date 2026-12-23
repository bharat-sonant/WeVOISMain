import { Component, OnDestroy, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import * as $ from "jquery";
import { AngularFireDatabase } from "angularfire2/database";
import { AngularFireModule } from "angularfire2";
import { CommonService } from "../services/common/common.service";
import { UsersService } from "../services/users/users.service";
import { AngularFirestore } from "@angular/fire/firestore";
import { HttpClient } from "@angular/common/http";
import { CityConfigService } from "../services/common/city-config.service";

@Component({
  selector: "app-login",
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.scss"],
})
export class LoginComponent implements OnInit, OnDestroy {
  constructor(public userService: UsersService, private router: Router, private commonService: CommonService, private toastr: ToastrService, public db: AngularFireDatabase, public dbFireStore: AngularFirestore, public httpService: HttpClient, private cityConfig: CityConfigService) { }
  userId: any;
  userName: any = "admin";
  expiryDate: any;
  portalAccessList: any[];
  vehicleList: any[];
  dustbinList: any[];
  fixdGeoLocations: any[];
  cityList: any[] = [];
  accessList: any[] = [];
  accessCity: any[] = [];
  cityName: any;
  toDayDate: any;
  divLoader = "#divLoader";
  roleJSONData: any;
  // Full user list (with password) is kept only in this variable for login comparison, never saved to any storage.
  fullUserListRequest: Promise<any> = null;

  messageDetail: messageDetail = {
    type: "Good Morning"
  };

  ngOnInit() {
    this.setCityDetailList();
    this.setCommonCityData();
    this.getRoles();
    this.getMessage();
    this.getRendomBackground();
    this.userService.setPortalPages();
    this.fullUserListRequest = this.userService.setWebPortalUsers();
    this.toDayDate = this.commonService.setTodayDate();
    $(".navbar-toggler").hide();
    $("#divSideMenus").hide();
    $("#divMainContent").css("width", "calc(100% - 1px)");
  }

  // This page hides the menu, so show it again and set the sidebar for the city of the user
  ngOnDestroy() {
    $(".navbar-toggler").css("display", "");
    $("#divSideMenus").css("display", "");
    $("#divMainContent").css("width", "");
    if (localStorage.getItem("loginStatus") == "Success") {
      this.commonService.citySelected.next();
    }
  }

  setCityDetailList() {
    this.cityConfig.whenReady().then(() => {
      this.cityList = this.cityConfig.getPortalCityList();
    });
  }

  setCommonCityData() {
    const path = "https://firebasestorage.googleapis.com/v0/b/dtdnavigator.appspot.com/o/Common%2FCityCommonData.json?alt=media";
    let cityCommonDataJSONInstance = this.httpService.get(path).subscribe(cityCommonDataJsonData => {
      cityCommonDataJSONInstance.unsubscribe();
      let keyArray = Object.keys(cityCommonDataJsonData);
      let list = [];
      for (let i = 0; i < keyArray.length; i++) {
        let key = keyArray[i];
        list.push({ city: key, latLng: cityCommonDataJsonData[key]["latLng"],cityLogo: cityCommonDataJsonData[key]["cityLogo"]});
        localStorage.setItem("CityCommonDataList", JSON.stringify(list));
      }
    }, error => {

    });
  }

  getRoles() {
    this.userService.getRoles().then((data: any) => {
      if (data != null) {
        this.roleJSONData = data;
      }
    });
  }

  getRendomBackground() {
    let imageList = [];
    imageList.push({ img: "col-md-6 bg-img no-gutters" });
    imageList.push({ img: "col-md-6 bg-img1 no-gutters" });
    imageList.push({ img: "col-md-6 bg-img2 no-gutters" });
    imageList.push({ img: "col-md-6 bg-img3 no-gutters" });
    imageList.push({ img: "col-md-6 bg-img4 no-gutters" });
    imageList.push({ img: "col-md-6 bg-img5 no-gutters" });
    let index = this.getRandomNumberBetween(0, 5);
    let element = <HTMLElement>document.getElementById("divBack");
    let className = element.className;
    $('#divBack').removeClass(className);
    $('#divBack').addClass(imageList[index]["img"]);
  }

  getRandomNumberBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  getMessage() {
    let time = new Date().getHours();
    if (time < 12) {
      this.messageDetail.type = "Good Morning";
    }
    else if (time >= 17) {
      this.messageDetail.type = "Good Evening";
    }
    else {
      this.messageDetail.type = "Good Afternoon";
    }
  }

  doLogin() {
    localStorage.setItem("loginDate", this.toDayDate);
    let userName = $("#txtUserName").val();
    let password = $("#txtPassword").val();
    this.getLoginUserList().then((userList: any) => {
      if (userList == null) {
        this.commonService.setAlertMessage("error", "Unable to verify login, Please try again !!!");
        return;
      }
      let userDetails = userList.find((item) => item.email == userName && item.password == password && item.isDelete == 0);
      // City details may still be downloading in background
      this.cityConfig.whenReady().then(() => this.processLogin(userDetails));
    });
  }

  // Uses the list already loaded on page open (or still loading). Downloads again only if that load failed or was cleared.
  getLoginUserList() {
    if (this.fullUserListRequest == null) {
      this.fullUserListRequest = this.userService.getPortalUserListFull();
    }
    return this.fullUserListRequest.then((userList: any) => {
      if (userList == null) {
        this.fullUserListRequest = null;
      }
      return userList;
    });
  }

  processLogin(userDetails: any) {
    if (userDetails != undefined) {
      if (userDetails.accessCities == "") {
        this.commonService.setAlertMessage("error", "No access given to you, Please contact to admin, Thanks for you patience !!!");
        return;
      }
      if (userDetails.roleId == 0) {
        this.commonService.setAlertMessage("error", "No access given to you, Please contact to admin, Thanks for you patience !!!");
        return;
      }

      if (userDetails.expiryDate != "") {
        this.expiryDate = userDetails.expiryDate;
        localStorage.setItem("expiryDate", this.expiryDate);
      } else {
        this.expiryDate = null;
        localStorage.setItem("expiryDate", null);
      }
      localStorage.setItem("userName", userDetails.name);
      localStorage.setItem("userID", userDetails.userId);
      localStorage.setItem("userKey", userDetails.userKey);
      localStorage.setItem("userType", userDetails.userType);
      localStorage.setItem("roleId", userDetails.roleId);
      if (userDetails.officeAppUserId != 0) {
        localStorage.setItem("officeAppUserId", userDetails.officeAppUserId);
      }
      // if (userDetails.accessCity != "") {
      //   localStorage.setItem("accessCity", userDetails.accessCity);
      //  }
      if (userDetails.isTaskManager != 0) {
        localStorage.setItem("isTaskManager", userDetails.isTaskManager);
      } else {
        localStorage.setItem("isTaskManager", "0");
      }
      if (userDetails.isActual != 0) {
        localStorage.setItem("isActual", userDetails.isActual);
      } else {
        localStorage.setItem("isActual", "0");
      }
      if (userDetails.isLock != 0) {
        localStorage.setItem("isLock", userDetails.isLock);
      } else {
        localStorage.setItem("isLock", "0");
      }
      if (userDetails.canUpdateAccountDetail != 0) {
        localStorage.setItem("canUpdateAccountDetail", userDetails.canUpdateAccountDetail);
      } else {
        localStorage.setItem("canUpdateAccountDetail", "0");
      }
      if (userDetails.canAcessVendorAgreement != 0) {
        localStorage.setItem("canAcessVendorAgreement", userDetails.canAcessVendorAgreement);
      } else {
        localStorage.setItem("canAcessVendorAgreement", "0");
      }
      if (userDetails.isAdmin != 0) {
        localStorage.setItem("isAdmin", userDetails.isAdmin);
      } else {
        localStorage.setItem("isAdmin", "0");
      }
      if (userDetails.isActualWorkPercentage != 0) {
        localStorage.setItem("isActualWorkPercentage", userDetails.isActualWorkPercentage);
      } else {
        localStorage.setItem("isActualWorkPercentage", "0");
      }
      if (userDetails.isAttendanceApprover != 0) {
        localStorage.setItem("isAttendanceApprover", userDetails.isAttendanceApprover);
      } else {
        localStorage.setItem("isAttendanceApprover", "0");
      }
      if (userDetails.isManager != null) {
        localStorage.setItem("isManager", userDetails.isManager);
      }
      else {
        localStorage.setItem("isManager", "0");
      }
      if (userDetails.canUpdateOpendepotPickDetail != null) {
        localStorage.setItem("canUpdateOpendepotPickDetail", userDetails.canUpdateOpendepotPickDetail);
      }
      else {
        localStorage.setItem("canUpdateOpendepotPickDetail", "0");
      }
      if (userDetails.canViewAttendance != null) {
        localStorage.setItem("canViewAttendance", userDetails.canViewAttendance);
      }
      else {
        localStorage.setItem("canViewAttendance", "0");
      }
      if (userDetails.canUpdateDustbinPickDetail != null) {
        localStorage.setItem("canUpdateDustbinPickDetail", userDetails.canUpdateDustbinPickDetail);
      }
      else {
        localStorage.setItem("canUpdateDustbinPickDetail", "0");
      }
      if (userDetails.canRemoveNotPickedDustbin != null) {
        localStorage.setItem("canRemoveNotPickedDustbin", userDetails.canRemoveNotPickedDustbin);
      }
      else {
        localStorage.setItem("canRemoveNotPickedDustbin", "0");
      }
      if (userDetails.canAccessBIDashboard != null) {
        localStorage.setItem("canAccessBIDashboard", userDetails.canAccessBIDashboard);
      }
      else {
        localStorage.setItem("canAccessBIDashboard", "0");
      }
      if (userDetails.canAddWardDutyOn != null) {
        localStorage.setItem("canAddWardDutyOn", userDetails.canAddWardDutyOn);
      }
      else {
        localStorage.setItem("canAddWardDutyOn", "0");
      }
      if (userDetails.canReimburseFuel != null) {
        localStorage.setItem("canReimburseFuel", userDetails.canReimburseFuel);
      }
      else {
        localStorage.setItem("canReimburseFuel", "0");
      }
      localStorage.setItem("notificationHalt", userDetails.notificationHalt);
      localStorage.setItem("haltDisableAccess", userDetails.haltDisableAccess);
      localStorage.setItem("notificationMobileDataOff", userDetails.notificationMobileDataOff);
      localStorage.setItem("notificationSkippedLines", userDetails.notificationSkippedLines);
      localStorage.setItem("notificationPickDustbins", userDetails.notificationPickDustbins);
      localStorage.setItem("notificationGeoSurfing", userDetails.notificationGeoSurfing);
      this.portalAccessList = JSON.parse(localStorage.getItem("portalAccess"));
      if (this.expiryDate != null) {
        if (new Date(this.commonService.setTodayDate()) < new Date(this.expiryDate)) {
          localStorage.setItem("loginStatus", "Success");
          this.fullUserListRequest = null;
          $(this.divLoader).show();
          let obj = {
            lastLogin: this.commonService.getTodayDateTime()
          }
          this.commonService.saveCommonJsonFile(obj, userDetails.userId + ".json", "/Common/EmployeeLastLogin/");
          this.setUserCityAccess(userDetails.userId, userDetails.accessCities, userDetails.roleId, userDetails.canAccessBIDashboard);
        } else {
          localStorage.setItem("loginStatus", "Fail");
          this.commonService.setAlertMessage("error", "Account Not Activate !!!");
        }
      } else {
        localStorage.setItem("expiryDate", null);
        localStorage.setItem("loginStatus", "Success");
        this.fullUserListRequest = null;
        $(this.divLoader).show();
        let obj = {
          lastLogin: this.commonService.getTodayDateTime()
        }
        this.commonService.saveCommonJsonFile(obj, userDetails.userId + ".json", "/Common/EmployeeLastLogin/");
        this.setUserCityAccess(userDetails.userId, userDetails.accessCities, userDetails.roleId, userDetails.canAccessBIDashboard);
      }

    } else {
      localStorage.setItem("loginStatus", "Fail");
      this.commonService.setAlertMessage("error", "Invalid username or password !!!");
    }
  }

  redirectHomePage() {
    if (this.accessList.length > 0) {
      localStorage.setItem("userAccessList", JSON.stringify(this.accessList));
      localStorage.setItem("accessCity", JSON.stringify(this.accessCity));
      this.cityName = this.accessList[0]["city"];
      localStorage.setItem("cityName", this.cityName);
      localStorage.setItem("isCityChange", "yes");
      if (this.accessCity.length === 1) {
        this.router.navigate(["/" + this.accessCity[0].city + "/home"]);
      } else {
        this.router.navigate(["/portal-access"]);
      }
    }
    else {
      this.commonService.setAlertMessage("error", "No access given to you, Please contact to admin, Thanks for you patience !!!");
    }
    $(this.divLoader).hide();
  }

  setUserCityAccess(userId: any, accessCities: any, roleId: any, canAccessBIDashboard: any) {
    let list = [
      { pageId: "2A2" },
      { pageId: "10C" },
      { pageId: "10D" },
      { pageId: "10E" },
      { pageId: "10F" },
      { pageId: "16I" },
      { pageId: "20U" }
    ];
    if (this.roleJSONData != null) {
      let cityList = accessCities.split(',');
      for (let i = 0; i < cityList.length; i++) {
        let city = cityList[i].trim();
        let cityDetail = this.cityList.find(item => item.city == city);
        if (cityDetail != undefined) {
          this.accessCity.push({ city: city, name: cityDetail.name });
        }
        if (this.roleJSONData[roleId]["pages"] != undefined) {
          let pagesList = this.roleJSONData[roleId]["pages"].split(',');
          for (let j = 0; j < pagesList.length; j++) {
            let accessDetails = this.portalAccessList.find((item) => item.pageID == pagesList[j].toString().trim());
            if (accessDetails != undefined) {
              let isPush = 0;
              let pageDetail = list.find(item => item.pageId == pagesList[j].toString().trim());
              if (pageDetail != undefined) {
                if (Number(canAccessBIDashboard) == 1) {
                  isPush = 1;
                }
              }
              else {
                isPush = 1;
              }

              if (isPush == 1) {
                this.accessList.push({
                  city: city,
                  userId: userId,
                  parentId: accessDetails.parentId,
                  pageId: accessDetails.pageID,
                  name: accessDetails.name,
                  url: accessDetails.url,
                  position: accessDetails.position,
                  img: accessDetails.img,
                });
              }
            }
          }
        }
      }
    }
    this.redirectHomePage();
  }
}


export class messageDetail {
  type: string;
}
