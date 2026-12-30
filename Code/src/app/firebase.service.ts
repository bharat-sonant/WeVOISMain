import { Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { AngularFireDatabase, AngularFireList, AngularFireObject } from "angularfire2/database";
import { FirebaseAppConfig, _firebaseAppFactory } from "angularfire2";
import { CityConfigService } from "./services/common/city-config.service";

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private _db: AngularFireDatabase;
  public fireBase: any;
  constructor(public zone: NgZone, private cityConfig: CityConfigService) { }


  getDatabaseByCity(city: any) {    
    let databaseName = "";
    let databaseURL = "";
    let storageBucket = "";
    let list = this.cityConfig.getList();
    let detail = list.find(item => item.city == city);
    if (detail != undefined) {
      this.fireBase = {
        apiKey: detail.apiKey,
        authDomain: detail.authDomain,
        databaseURL: detail.databaseURL,
        projectId: detail.projectId,
        storageBucket: detail.storageBucket,
        messagingSenderId: detail.messagingSenderId
      };
      databaseName = detail.databaseName;
      databaseURL = detail.databaseURL;
    }

    
    return new AngularFireDatabase(
      _firebaseAppFactory(this.fireBase, databaseName),
      databaseName,
      databaseURL,
      PLATFORM_ID,
      this.zone
    );
  }
}
