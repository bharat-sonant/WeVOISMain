/*
  Runs the api on this computer for testing: node functions/local.js
  "npm start" sends /api calls here (see proxy.conf.json). Not used on live.
*/
const http = require("http");
const { handleRequest } = require("./api");

const PORT = 5001;

http.createServer(handleRequest).listen(PORT, "127.0.0.1", () => {
  console.log("Local api is running: http://localhost:" + PORT + "/api/city-details");
});
