import { Component, OnInit } from '@angular/core';
import { FirebaseService } from "../../firebase.service";
import { CommonService } from '../../services/common/common.service';
import { HttpClient } from "@angular/common/http";
import { AngularFirestore } from "@angular/fire/firestore";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { UsersService } from "../../services/users/users.service";

@Component({
  selector: 'app-special-users',
  templateUrl: './special-users.component.html',
  styleUrls: ['./special-users.component.scss']
})
export class SpecialUsersComponent implements OnInit {

  constructor(public dbFireStore: AngularFirestore, public fs: FirebaseService, private commonService: CommonService, public httpService: HttpClient, private modalService: NgbModal, private usersService: UsersService) { }
  db: any;
  cityName: any;
  userList: any[] = [];
  // Portal users a BackOffice user can be linked to; the app takes employee edit permissions from the linked portal user
  portalUserList: any[] = [];
  userJsonObject: any = null;
  divLoader = "#divLoader";
  ddlType = "#ddlType";
  ddlPortalUser = "#ddlPortalUser";
  txtUserName = "#txtUserName";
  txtPassword = "#txtPassword";
  userId = "#key";
  deleteKey = "#deleteKey";
  // Only portal users with the "Is Admin" flag can see BackOffice user passwords
  canViewPassword = false;

  ngOnInit() {
    this.cityName = localStorage.getItem("cityName");
    this.canViewPassword = localStorage.getItem("isAdmin") == "1";
    this.commonService.chkUserPageAccess(window.location.href, this.cityName);
    this.getPortalUserList();
    this.getUserList();
  }

  getPortalUserList() {
    this.usersService.getPortalUsers().then((data: any) => {
      let list = [];
      if (data != null) {
        Object.keys(data).forEach(key => {
          let user = data[key];
          if (key != "lastKey" && user != null && user["name"] != null && user["isDelete"] != 1) {
            list.push({ userId: String(user["userId"]), name: user["name"] });
          }
        });
      }
      this.portalUserList = list.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  getPortalUserName(portalUserId: any) {
    let user = this.portalUserList.find(item => item.userId == portalUserId);
    return user != undefined ? user.name : "";
  }

  getUserList() {
    $(this.divLoader).show();
    this.userList = [];
    const path = this.commonService.fireStoragePath + this.commonService.getFireStoreCity() + "%2FSettings%2FSpecialUsers.json?alt=media";
    let userInstance = this.httpService.get(path).subscribe(userData => {
      userInstance.unsubscribe();
      if (userData != null) {
        this.userJsonObject = userData;
        let keyArray = Object.keys(userData);
        if (keyArray.length > 0) {
          for (let i = 0; i < keyArray.length; i++) {
            let id = keyArray[i];
            if (id != "lastKey") {
              this.userList.push({ id: id, password: userData[id]["password"], type: userData[id]["type"], username: userData[id]["username"], portalUserId: userData[id]["portalUserId"] || "" });
              this.userList = this.commonService.transformNumeric(this.userList, "username");
            }
          }
        }
      }
      $(this.divLoader).hide();
    }, error => {
      $(this.divLoader).hide();
      this.commonService.setAlertMessage("error", "Sorry! no record found !!!");
    });
  }

  openModel(content: any, id: any, type: any) {
    this.clearPopUp();
    this.modalService.open(content, { size: "lg" });
    let windowHeight = $(window).height();
    let height = 395;
    let width = 400;
    if (type == "delete") {
      height = 160;
    }
    let marginTop = Math.max(0, (windowHeight - height) / 2) + "px";
    $("div .modal-content").parent().css("max-width", "" + width + "px").css("margin-top", marginTop);
    $("div .modal-content").css("height", height + "px").css("width", "" + width + "px");
    $("div .modal-dialog-centered").css("margin-top", "26px");
    if (id != "0") {
      if (type == "delete") {
        $(this.deleteKey).val(id);
      }
      else {
        $(this.userId).val(id);
        let userDetail = this.userList.find((item) => item.id == id);
        if (userDetail != undefined) {
          $(this.txtUserName).val(userDetail.username);
          if (this.canViewPassword) {
            $(this.txtPassword).val(userDetail.password);
          }
          else {
            $(this.txtPassword).attr("placeholder", "Password (leave blank to keep current)");
          }
          $(this.ddlType).val(userDetail.type);
          $(this.ddlPortalUser).val(userDetail.portalUserId || "0");
        }
      }
    }
  }

  clearPopUp() {
    $(this.txtUserName).val("");
    $(this.txtPassword).val("");
    $(this.txtPassword).attr("placeholder", "Password");
    $(this.ddlType).val("0");
    $(this.ddlPortalUser).val("0");
  }

  closeModel() {
    this.modalService.dismissAll();
  }

  deleteUser() {
    if ($(this.deleteKey).val() != "0") {
      let userId = Number($(this.deleteKey).val());
      delete this.userJsonObject[userId];
      let filePath = "/Settings/";
      let fileName = "SpecialUsers.json";
      this.commonService.saveJsonFile(this.userJsonObject, fileName, filePath);
      this.updateUserList(userId, "delete");
    }
  }

  saveUsers() {
    let msg = "";
    // Non-admins don't see the stored password, so a blank password while editing keeps the current one
    let keepExistingPassword = !this.canViewPassword && $(this.userId).val() != "0";
    if ($(this.txtPassword).val() == "" && !keepExistingPassword) {
      msg = "Please enter password !!!";
    }
    if ($(this.txtUserName).val() == "") {
      msg = "Please enter user name !!!";
    }
    if ($(this.ddlType).val() == "0") {
      msg = "Please select user type !!!";
    }
    if (msg != "") {
      this.commonService.setAlertMessage("error", msg);
      return;
    }

    let isAdd = true;
    let lastKey = 1
    if (this.userJsonObject == null) {
      this.userJsonObject = {};
    }
    else {
      if ($(this.userId).val() == "0") {
        let userDetail = this.userList.find(item => item.username == $(this.txtUserName).val());
        if (userDetail != undefined) {
          isAdd = false;
        }
        lastKey = Number(this.userJsonObject["lastKey"]) + 1;
        this.userJsonObject["lastKey"] = lastKey;
      }
      else {
        lastKey = Number($(this.userId).val());
        let userDetail = this.userList.find(item => item.username == $(this.txtUserName).val() && item.id != lastKey);
        if (userDetail != undefined) {
          isAdd = false;
        }
      }
    }
    if (isAdd == false) {
      this.commonService.setAlertMessage("error", "User name already exist !!!");
      return;
    }
    let portalUserId = $(this.ddlPortalUser).val() != "0" ? $(this.ddlPortalUser).val() : "";
    let password = $(this.txtPassword).val();
    if (password == "" && keepExistingPassword && this.userJsonObject[lastKey] != null) {
      password = this.userJsonObject[lastKey]["password"];
    }
    const data = {
      password: password,
      type: $(this.ddlType).val(),
      username: $(this.txtUserName).val(),
      portalUserId: portalUserId
    }
    this.userJsonObject[lastKey] = data;
    let filePath = "/Settings/";
    let fileName = "SpecialUsers.json";
    this.commonService.saveJsonFile(this.userJsonObject, fileName, filePath);
    this.updateUserList(lastKey, "", password);
  }

  updateUserList(lastKey: any, type: any, password: any = "") {
    if (type == "delete") {
      this.userList = this.userList.filter(item => item.id != lastKey);
      this.commonService.setAlertMessage("success", "User deleted successfully !!!");
    }
    else {
      let portalUserId = $(this.ddlPortalUser).val() != "0" ? $(this.ddlPortalUser).val() : "";
      if (this.userList.length == 0) {
        this.userList.push({ id: lastKey, password: password, type: $(this.ddlType).val(), username: $(this.txtUserName).val(), portalUserId: portalUserId });
      }
      else {
        let userDetail = this.userList.find((item) => item.id == lastKey);
        if (userDetail == undefined) {
          this.userList.push({ id: lastKey, password: password, type: $(this.ddlType).val(), username: $(this.txtUserName).val(), portalUserId: portalUserId });
          this.userList = this.commonService.transformNumeric(this.userList, "username");
        }
        else {
          userDetail.password = password;
          userDetail.username = $(this.txtUserName).val();
          userDetail.type = $(this.ddlType).val();
          userDetail.portalUserId = portalUserId;
        }
      }
      this.commonService.setAlertMessage("success", "Data saved successfully !!!");
    }
    this.closeModel();
  }
}
