import { Component, OnInit } from '@angular/core';
import { CommonService } from "../../services/common/common.service";
import { UsersService } from "../../services/users/users.service";
import { ActivatedRoute, Router } from "@angular/router";
import { AngularFirestore } from "@angular/fire/firestore";

@Component({
  selector: 'app-role-page-access',
  templateUrl: './role-page-access.component.html',
  styleUrls: ['./role-page-access.component.scss']
})
export class RolePageAccessComponent implements OnInit {

  constructor(public userService: UsersService, public dbFireStore: AngularFirestore, private commonService: CommonService, private router: Router, private actRoute: ActivatedRoute) { }
  roleJSONData: any;
  roleId: any;
  roleName: any;
  cityName: any;
  accessList: any;
  roleAccessPages: any[] = [];
  divLoader = "#divLoader";
  // Permissions shown under a page row, set for all active users of this role on save:
  // Employees Detail -> Can verify employee documents; BackOffice User -> Can edit old fuel entries (BackOffice App)
  rolePermissions: any[] = [
    {
      pageId: "16F", key: "canVerifyEmployeeDocuments", label: "Can verify employee documents",
      tip: "All active users of this role get Can verify employee documents (Employee Detail page) when you save. Unchecking removes it from them.",
      checked: false, saved: false
    },
    {
      pageId: "16C", key: "canEditOldFuelEntry", label: "Can edit old fuel entries (BackOffice App)",
      tip: "All active users of this role can add and edit fuel entries older than 2 days in the BackOffice app when you save. Unchecking removes it from them.",
      checked: false, saved: false
    }
  ];

  ngOnInit() {
    this.setDefaults();
  }

  setDefaults() {
    this.cityName = localStorage.getItem('cityName');
    this.roleId = this.actRoute.snapshot.paramMap.get("id");
    this.getRoles();
  }

  getRoles() {
    $(this.divLoader).show();
    this.userService.getRoles().then((data: any) => {
      if (data != null) {
        this.roleJSONData = data;
        this.roleName = "(" + this.roleJSONData[this.roleId.toString()]["roleName"] + ")";
        if (this.roleJSONData[this.roleId.toString()]["pages"] != null) {
          let pages = this.roleJSONData[this.roleId.toString()]["pages"];
          let dataList = pages.toString().split(",");
          for (let i = 0; i < dataList.length; i++) {
            this.roleAccessPages.push({ pageId: dataList[i].trim() });
          }
        }
        this.getPortalPages();
        this.getRolePermissions();
      }
    });
  }

  permissionsForPage(pageId: any) {
    return this.rolePermissions.filter((perm) => perm.pageId == pageId);
  }

  // A permission is checked when every active user of this role has it
  getRolePermissions() {
    this.userService.getPortalUsers().then((data: any) => {
      let roleUsers = this.getActiveRoleUserKeys(data);
      this.rolePermissions.forEach((perm) => {
        perm.checked = roleUsers.length > 0 && roleUsers.every((key) => Number(data[key][perm.key]) === 1);
        perm.saved = perm.checked;
      });
    });
  }

  getActiveRoleUserKeys(data: any) {
    if (data == null) return [];
    return Object.keys(data).filter((key) => data[key] != null && typeof data[key] === "object" && data[key]["name"] != null
      && Number(data[key]["roleId"]) === Number(this.roleId) && Number(data[key]["isDelete"]) !== 1);
  }

  // Sets the changed permissions for all active users of this role, in one save of the portal users
  saveRolePermissions() {
    return new Promise((resolve) => {
      let changed = this.rolePermissions
        .map((perm) => {
          let element = <HTMLInputElement>document.getElementById("chk" + perm.key);
          return { key: perm.key, isChecked: element != null && element.checked == true, saved: perm.saved };
        })
        .filter((perm) => perm.isChecked !== perm.saved);
      if (changed.length === 0) {
        resolve(null);
        return;
      }
      this.userService.getPortalUsers().then((data: any) => {
        let roleUsers = this.getActiveRoleUserKeys(data);
        if (roleUsers.length > 0) {
          roleUsers.forEach((key) => {
            changed.forEach((perm) => { data[key][perm.key] = perm.isChecked ? 1 : 0; });
          });
          this.userService.savePortalUsers(data);
          this.userService.setWebPortalUsers();
        }
        resolve(null);
      });
    });
  }

  getPortalPages() {
    this.accessList = [];
    this.userService.getPortalPages().then((data: any) => {
      if (data != null) {
        let pageList = JSON.parse(JSON.stringify(data));
        let firstData = pageList.filter((e) => e.parentId === 0);
        if (firstData.length > 0) {
          for (let i = 0; i < firstData.length; i++) {
            let index = firstData[i]["pageID"];
            let sno = firstData[i]["position"];
            let name = firstData[i]["name"];
            let isCheck = "";
            let pageAccess = this.roleAccessPages.find((item) => item.pageId == index);
            if (pageAccess != undefined) {
              isCheck = "checked";
            }
            let secondLevel = [];
            this.accessList.push({ sno: sno, pageID: index, name: name, ischeck: isCheck, secondLevel: secondLevel, });
            let secondData = pageList.filter((e) => e.parentId === index);
            if (secondData.length > 0) {
              for (let j = 0; j < secondData.length; j++) {
                index = secondData[j]["pageID"];
                sno = secondData[j]["position"];
                name = secondData[j]["name"];
                isCheck = "";
                let pageAccess = this.roleAccessPages.find((item) => item.pageId == index);
                if (pageAccess != undefined) {
                  isCheck = "checked";
                }
                let thirdLevel = [];

                secondLevel.push({ sno: sno, pageID: index, name: name, ischeck: isCheck, thirdLevel: thirdLevel, });
                let thirdData = pageList.filter((e) => e.parentId === index);
                if (thirdData.length > 0) {
                  for (let k = 0; k < thirdData.length; k++) {
                    index = thirdData[k]["pageID"];
                    sno = thirdData[k]["position"];
                    name = thirdData[k]["name"];
                    isCheck = "";
                    let pageAccess = this.roleAccessPages.find((item) => item.pageId == index);
                    if (pageAccess != undefined) {
                      isCheck = "checked";
                    }
                    thirdLevel.push({ sno: sno, pageID: index, name: name, ischeck: isCheck, });
                  }
                  secondLevel[secondLevel.length - 1]["thirdLevel"] = thirdLevel;
                }
              }
              this.accessList[this.accessList.length - 1]["secondLevel"] = secondLevel;
            }
          }
        }
        $(this.divLoader).hide();
      }
    });
  }

  saveRoleAccess() {
    let accessPages = "";
    for (let i = 0; i < this.accessList.length; i++) {
      let pageID = this.accessList[i]["pageID"];
      let elmID = "chk" + pageID;
      let element = <HTMLInputElement>document.getElementById(elmID);
      if (element.checked == true) {
        if (accessPages != "") {
          accessPages = accessPages + ", ";
        }
        accessPages = accessPages + pageID;
      }
      if (this.accessList[i]["secondLevel"].length > 0) {
        let secondLevel = this.accessList[i]["secondLevel"];
        for (let j = 0; j < secondLevel.length; j++) {
          pageID = secondLevel[j]["pageID"];
          elmID = "chk" + pageID;
          element = <HTMLInputElement>document.getElementById(elmID);
          if (element.checked == true) {
            if (accessPages != "") {
              accessPages = accessPages + ", ";
            }
            accessPages = accessPages + pageID;
          }

          if (secondLevel[j]["thirdLevel"].length > 0) {
            let thirdLevel = secondLevel[j]["thirdLevel"];
            for (let k = 0; k < thirdLevel.length; k++) {
              pageID = thirdLevel[k]["pageID"];
              elmID = "chk" + pageID;
              element = <HTMLInputElement>document.getElementById(elmID);
              if (element.checked == true) {
                if (accessPages != "") {
                  accessPages = accessPages + ", ";
                }
                accessPages = accessPages + pageID;
              }
            }
          }
        }
      }
    }
    if (accessPages == "") {
      delete this.roleJSONData[this.roleId.toString()]["pages"];
    }
    else {
      this.roleJSONData[this.roleId.toString()]["pages"] = accessPages;
    }
    this.userService.saveRoles(this.roleJSONData);
    $(this.divLoader).show();
    this.saveRolePermissions().then(() => {
      $(this.divLoader).hide();
      this.commonService.setAlertMessage("success", "Portal access updated successfully");
      this.router.navigate(['/' + this.cityName + '/18A/roles']);
    });
  }

  cancelEntry() {
    this.router.navigate(["/" + this.cityName + "/18A/roles"]);
  }

  setAccess(mainPageId: any, secondPageId: any) {
    let pageDetail = this.accessList.find(item => item.pageID == mainPageId);
    if (pageDetail != undefined) {
      let isMainChecked = false;
      let isSecondChecked = false;
      let secondList = pageDetail.secondLevel;
      let secondPageDetail = secondList.find(item => item.pageID == secondPageId);
      if (secondPageDetail != undefined) {
        let thirdList = secondPageDetail.thirdLevel;
        if (thirdList.length > 0) {
          for (let j = 0; j < thirdList.length; j++) {
            if ((<HTMLInputElement>document.getElementById("chk" + thirdList[j]["pageID"])).checked == true) {
              isSecondChecked = true;
              isMainChecked = true;
            }
          }
          if (isSecondChecked == true) {
            (<HTMLInputElement>document.getElementById("chk" + secondPageId)).checked = true;
          }
          else {
            (<HTMLInputElement>document.getElementById("chk" + secondPageId)).checked = false;
          }
        }
      }
      else if ((<HTMLInputElement>document.getElementById("chk" + mainPageId)).checked == true) {
        isMainChecked = true;
      }
      if (isMainChecked == false) {
        for (let j = 0; j < secondList.length; j++) {
          if ((<HTMLInputElement>document.getElementById("chk" + secondList[j]["pageID"])).checked == true) {
            isMainChecked = true;
          }
        }
      }

      if (isMainChecked == true) {
        (<HTMLInputElement>document.getElementById("chk" + mainPageId)).checked = true;
      }
      else {
        (<HTMLInputElement>document.getElementById("chk" + mainPageId)).checked = false;
      }
    }
  }
}
