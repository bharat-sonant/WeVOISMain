/*
  Runs the api on Google Cloud Run (started by "npm start", see package.json).
  Cloud Run gives the port in process.env.PORT. For testing on this computer use local.js.
*/
const http = require("http");
const { handleRequest } = require("./api");

const PORT = process.env.PORT || 8080;

http.createServer(handleRequest).listen(PORT, "0.0.0.0", () => {
  console.log("Api is running on port " + PORT);
});
