import { Component, OnInit } from "@angular/core";
import { CommonService } from "../../services/common/common.service";
import { MapService } from "../../services/map/map.service";
import { ToastrService } from "ngx-toastr"; // Alert message using NGX toastr
import { ActivatedRoute, Router } from "@angular/router";
import { FirebaseService } from "../../firebase.service";

@Component({
  selector: "app-portal-services",
  templateUrl: "./portal-services.component.html",
  styleUrls: ["./portal-services.component.scss"],
})
export class PortalServicesComponent implements OnInit {
  constructor(public fs: FirebaseService, private router: Router, public toastr: ToastrService, private commonService: CommonService, private mapService: MapService) { }

  userId: any;
  cityName: any;
  db: any;
  userType: any;
  isActual: any;
  ngOnInit() {
    this.cityName = localStorage.getItem("cityName");
    this.commonService.chkUserPageAccess(window.location.href, this.cityName);
    this.db = this.fs.getDatabaseByCity(this.cityName);
    this.userId = localStorage.getItem("userID");
    if (localStorage.getItem("userType") == "External User") {
      this.userType = "1";
    }
    else {
      this.userType = "2";
    }
    this.isActual = localStorage.getItem("isActual");
    this.getUserAccess();
  }

  getUserAccess() {
    let userAccessList = JSON.parse(localStorage.getItem("userAccessList"));
    if (userAccessList != null) {
      console.log(userAccessList.length);
      for (let i = 0; i < userAccessList.length; i++) {
        if (userAccessList[i]["pageId"] == "8M" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divPenalty").show();
        }
        if (userAccessList[i]["pageId"] == "8N" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divAccount").show();
        }
        if (userAccessList[i]["pageId"] == "8O" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divKMLtoJSON").show();
        }
        if (userAccessList[i]["pageId"] == "8Q" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divWorkPercentage").show();
        }
        if (userAccessList[i]["pageId"] == "8R" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divChangeLineData").show();
        }
        if (userAccessList[i]["pageId"] == "8S" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divSettings").show();
        }
        if (userAccessList[i]["pageId"] == "8V" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divDustbinWardMapping").show();
        }
        if (userAccessList[i]["pageId"] == "8W" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divWardLineWeightage").show();
        }
        if (userAccessList[i]["pageId"] == "8X" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divChangeLineMarkerData").show();
        }
        if (userAccessList[i]["pageId"] == "8Y" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
            $("#divScanCardManipulation").show();
        }
        if (userAccessList[i]["pageId"] == "8Z" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divSetNearbyWard").show();
        }
        if (userAccessList[i]["pageId"] == "8Z" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divSetNearbyWard").show();
        }
        if (userAccessList[i]["pageId"] == "8A1" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          if (this.cityName == "test") {
            $("#divBGManagement").show();
          }
        }
        if (userAccessList[i]["pageId"] == "8A2" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divPortalReview").show();
        }
        if (userAccessList[i]["pageId"] == "8A3" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divManageWardWorkTime").show();
        }
        if (userAccessList[i]["pageId"] == "8A4" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divOpenDepotWardMapping").show();
        }
        if (userAccessList[i]["pageId"] == "8A5" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divWebPortalSettings").show();
        }
        if (userAccessList[i]["pageId"] == "8A6" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          if (localStorage.getItem("canAddWardDutyOn") == "1") {
            $("#divWardDutyOn").show();
          }
        }
        if (userAccessList[i]["pageId"] == "8A7" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divFreeAssignment").show();
        }
        if (userAccessList[i]["pageId"] == "8A8" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divDeleteCard").show();
        }
        if (userAccessList[i]["pageId"] == "8A9" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divDummyHeplerDevice").show();
        }
        if (userAccessList[i]["pageId"] == "8A10" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divWardSetting").show();
        }
        if (userAccessList[i]["pageId"] == "8A11" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divAllowAutoScan").show();
        }
        if (userAccessList[i]["pageId"] == "8A12" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divAddVehicleDetail").show();
        }
        if (userAccessList[i]["pageId"] == "8A13" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divHisarNewCardMapping").show();
        }
        if (userAccessList[i]["pageId"] == "8A14" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divSetLsatLineCompleted").show();
        }
        if (userAccessList[i]["pageId"] == "8A15" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divWardRouteAutoScan").show();
        }
        if (userAccessList[i]["pageId"] == "8A16" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divBGServices").show();
        }
        if (userAccessList[i]["pageId"] == "8A18" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divCircleSettings").show();
        }
        if (userAccessList[i]["pageId"] == "8A17" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divHisarSwmVehicle").show();
        }
        if (userAccessList[i]["pageId"] == "8A19" && userAccessList[i]["userId"] == this.userId && userAccessList[i]["city"] == this.cityName) {
          $("#divManageWards").show();
        }
      }
    }
  }

  goToPage(url: any) {
    url = localStorage.getItem("cityName") + url;
    this.router.navigate([url]);
  }

  goToURL(url: any) {
    let newUrl = url.split("https://mainportal-react.web.app/userId/")[1];

    url = "https://main-wevois.firebaseapp.com/" + localStorage.getItem("userID") + "/" + newUrl;
    window.open(url, "_blank");
  }

  goToOuterURL(url: any) {
    let newUrl = url.split("https://mainportal-react.web.app/userId/")[1];

    url = "https://main-wevois.firebaseapp.com/" + this.cityName + "/" + this.userId + "/" + this.userType + "/" + this.isActual + "/" + newUrl;

    window.open(url, "_blank");
  }
}
