/*
  GET /api/city-details
  Reads CityDetails.json from storage and returns it encrypted: { "data": "<base64 of iv + encrypted text + auth tag>" }
  The portal decrypts it in src/app/services/common/city-config.service.ts.

  This only keeps the details unreadable in the network tab. The key is also present in the portal code,
  so it is not a replacement for login checks or database rules.
*/
const https = require("https");
const crypto = require("crypto");

const CITY_DETAIL_URL = "https://firebasestorage.googleapis.com/v0/b/dtdnavigator.appspot.com/o/Common%2FCityDetails.json?alt=media";
// Keep this key same as cityDetailKey in city-config.service.ts. Do not use it for anything else.
const CITY_DETAIL_KEY = "0tTqYza77NOGnZagfYQCer+5UAP8IumzAX5efw6jw+g=";
const SERVER_COPY_TIME = 5 * 60 * 1000;
const REQUEST_TIMEOUT = 20000;

let savedResponse = null;
let savedTime = 0;
let runningRequest = null;

function downloadCityDetails() {
  return new Promise((resolve, reject) => {
    const request = https.get(CITY_DETAIL_URL, (response) => {
      const parts = [];
      response.on("data", (part) => parts.push(part));
      response.on("error", reject);
      response.on("end", () => {
        if (response.statusCode != 200) {
          reject(new Error("CityDetails.json returned status " + response.statusCode));
          return;
        }
        try {
          const list = JSON.parse(Buffer.concat(parts).toString("utf8"));
          if (!Array.isArray(list) || list.length == 0) {
            throw new Error("list is empty");
          }
          resolve(list);
        } catch (error) {
          reject(new Error("CityDetails.json is not valid"));
        }
      });
    });
    request.setTimeout(REQUEST_TIMEOUT, () => request.destroy(new Error("CityDetails.json request timeout")));
    request.on("error", reject);
  });
}

function encrypt(list) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(CITY_DETAIL_KEY, "base64"), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(list), "utf8"), cipher.final()]);
  return Buffer.concat([iv, encrypted, cipher.getAuthTag()]).toString("base64");
}

/* Uses the copy kept on server for 5 minutes. If the new file fails or is not valid, the last correct copy is returned. */
function getEncryptedCityDetails() {
  if (savedResponse != null && Date.now() - savedTime < SERVER_COPY_TIME) {
    return Promise.resolve(savedResponse);
  }
  if (runningRequest == null) {
    runningRequest = downloadCityDetails().then((list) => {
      savedResponse = JSON.stringify({ data: encrypt(list) });
      savedTime = Date.now();
      return savedResponse;
    }).catch((error) => {
      console.error(error.message);
      if (savedResponse == null) {
        throw error;
      }
      return savedResponse;
    }).then((result) => {
      runningRequest = null;
      return result;
    }, (error) => {
      runningRequest = null;
      throw error;
    });
  }
  return runningRequest;
}

function send(res, status, cacheControl, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cacheControl);
  res.end(body);
}

function handleRequest(req, res) {
  const path = req.url.split("?")[0];
  if (path != "/api/city-details") {
    send(res, 404, "no-store", JSON.stringify({ error: "Not found" }));
    return Promise.resolve();
  }
  if (req.method != "GET") {
    send(res, 405, "no-store", JSON.stringify({ error: "Method not allowed" }));
    return Promise.resolve();
  }
  return getEncryptedCityDetails().then((body) => {
    // Browser keeps the encrypted copy for one day, used on page refresh. Login page always takes a fresh one.
    send(res, 200, "private, max-age=86400", body);
  }, () => {
    send(res, 502, "no-store", JSON.stringify({ error: "City details not available" }));
  });
}

module.exports = { handleRequest };
