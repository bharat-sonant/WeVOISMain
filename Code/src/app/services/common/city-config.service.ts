import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { timeout } from "rxjs/operators";
import { environment } from "../../../environments/environment";

/*
  Holds the details of all cities (database url, api key, storage path etc.) in memory only.
  The file is downloaded once when the app opens, before any page is shown (see APP_INITIALIZER in app.module.ts).
  These details must never be saved in localStorage / sessionStorage.
*/
@Injectable({
  providedIn: "root",
})
export class CityConfigService {
  private cityDetailList: any[] = [];
  // Api returns the details encrypted (see functions/api.js)
  private cityDetailPath = "/api/city-details";
  // Same key as CITY_DETAIL_KEY in functions/api.js. Do not use it for anything else.
  private cityDetailKey = environment.cityDetailKey;
  private maxAttempts = 3;
  private retryDelay = 1500;
  private requestTimeout = 30000;
  private loadRequest: Promise<any> = Promise.resolve();

  constructor(private httpService: HttpClient) { }

  /* Details of all cities */
  getList() {
    return this.cityDetailList;
  }

  /* Details of one city, undefined when the city is not found */
  getCity(city: any) {
    return this.cityDetailList.find(item => item.city == city);
  }

  /* Cities shown in the portal (isOuter = "no") */
  getPortalCityList() {
    let list = this.cityDetailList.filter(item => item.isOuter == "no");
    return list.sort((a, b) => b.cityName > a.cityName ? 1 : -1);
  }

  /* Called once on app start. Pages open only after this is resolved. */
  load(): Promise<any> {
    // Logout does not need city details. Login page reloads the app, so they are downloaded there.
    if (window.location.pathname == "/logout") {
      return Promise.resolve();
    }
    this.loadRequest = this.download(1).then((list: any[]) => {
      this.cityDetailList = list;
      this.updateLocalStorage();
    }, () => {
      this.showLoadError();
      // Never resolved, so that no page opens without city details. User can retry from the message.
      return new Promise(() => { });
    });
    // Login page opens without waiting, the file is downloaded in background and login waits for it (see whenReady).
    // When a city is already selected the sidebar connects to its database, so the details are needed first.
    if (window.location.pathname == "/login" && localStorage.getItem("cityName") == null) {
      return Promise.resolve();
    }
    return this.loadRequest;
  }

  /* Resolved when the city details are downloaded */
  whenReady(): Promise<any> {
    return this.loadRequest;
  }

  private download(attempt: number): Promise<any> {
    // Login page always downloads fresh details (and updates the copy in browser cache), other pages use the cached copy.
    // Next attempts also skip the cached copy, as it may be the reason of failure.
    let cache: RequestCache = attempt > 1 || /\/login$/.test(window.location.pathname) ? "reload" : "default";
    let request = fetch(this.cityDetailPath, { cache: cache }).then(response => {
      if (!response.ok) {
        throw new Error("City details not found");
      }
      return response.json();
    }).then((result: any) => this.decrypt(result.data));
    let timer = new Promise((resolve, reject) => setTimeout(() => reject(new Error("Timeout")), this.requestTimeout));
    return Promise.race([request, timer]).then((data: any) => {
      if (!Array.isArray(data) || data.length == 0) {
        throw new Error("City details not found");
      }
      return data;
    }).catch((error) => {
      if (attempt >= this.maxAttempts) {
        throw error;
      }
      return new Promise((resolve) => setTimeout(resolve, this.retryDelay)).then(() => this.download(attempt + 1));
    });
  }

  /* Data is base64 of iv (12 bytes) + encrypted text. Works only on https and localhost. */
  private decrypt(data: string): Promise<any> {
    let bytes = this.toBytes(data);
    return Promise.resolve(crypto.subtle.importKey("raw", this.toBytes(this.cityDetailKey), "AES-GCM", false, ["decrypt"]))
      .then((key: any) => crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12)))
      .then((text: any) => JSON.parse(new TextDecoder().decode(text)));
  }

  private toBytes(base64: string) {
    let text = atob(base64);
    let bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) {
      bytes[i] = text.charCodeAt(i);
    }
    return bytes;
  }

  /* Removes the full details saved by older builds and keeps only the non sensitive fields in "cityList" */
  private updateLocalStorage() {
    localStorage.removeItem("CityDetailList");
    let list = this.getPortalCityList().map(item => ({
      city: item.city,
      name: item.name,
      cityName: item.cityName,
      storageCity: item.storageCity,
      isArchived: item.isArchived
    }));
    localStorage.setItem("cityList", JSON.stringify(list));
  }

  private showLoadError() {
    let element = document.createElement("div");
    element.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;";
    let message = document.createElement("p");
    message.textContent = "Unable to load city details. Please check your internet connection and try again.";
    let button = document.createElement("button");
    button.textContent = "Retry";
    button.className = "btn btn-primary";
    button.onclick = () => window.location.reload();
    element.appendChild(message);
    element.appendChild(button);
    document.body.appendChild(element);
  }
}
