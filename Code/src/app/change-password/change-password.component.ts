import { Component, OnInit } from '@angular/core';
import { AngularFirestore } from "@angular/fire/firestore";
import { CommonService } from "../services/common/common.service";
import { UsersService } from "../services/users/users.service";

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss']
})
export class ChangePasswordComponent implements OnInit {

  constructor(public dbFireStore: AngularFirestore, public commonService: CommonService, private userService: UsersService) { }

  userId: any;
  userKey: any;
  userJsonData:any;
  ngOnInit() {
    this.userId = localStorage.getItem("userID");
    this.getPortalUsers();
  }
  
  getPortalUsers() {
    this.userService.getPortalUsers().then((data: any) => {
      if (data != null) {
        this.userJsonData = data;
      }
    });
  }

  changePassword() {
    if ($('#txtOldPassword').val() == "") {
      this.commonService.setAlertMessage("error", "Please enter old password !!!");
      return;
    }
    if ($('#txtNewPassword').val() == "") {
      this.commonService.setAlertMessage("error", "Please enter new password !!!");
      return;
    }
    if ($('#txtConfirmPassword').val() == "") {
      this.commonService.setAlertMessage("error", "Please enter re-type password !!!");
      return;
    }
    if (this.userJsonData == null || this.userJsonData[this.userId.toString()] == null) {
      this.commonService.setAlertMessage("error", "Unable to verify user, Please try again !!!");
      return;
    }
    let oldPassword = $('#txtOldPassword').val();
    // Old password is compared with the user's record fetched in memory, not with localStorage.
    if (oldPassword != this.userJsonData[this.userId.toString()]["password"]) {
      this.commonService.setAlertMessage("error", "Old password not correct !!!");
      return;
    }
    if ($('#txtNewPassword').val() != $('#txtConfirmPassword').val()) {
      this.commonService.setAlertMessage("error", "Re-type password not matched to new password !!!");
      return;
    }
    let password = $('#txtNewPassword').val().toString().trim();
    this.userJsonData[this.userId.toString()]["password"]=password;
    this.userService.savePortalUsers(this.userJsonData);
    this.commonService.setAlertMessage("success", "Password changed successfully!!!");
    $('#txtOldPassword').val("");
    $('#txtNewPassword').val("");
    $('#txtConfirmPassword').val("");
  }

}
