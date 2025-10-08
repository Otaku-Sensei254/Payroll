const express = require("express");
const app = express();
const TokenRoute = require("./Routes/GetToken");

app.use(express.json());

app.get("/", (req, res) => {
  res.send("STK PUSH in progress......");
});

app.use("/token", TokenRoute);

app.listen(8080, () => {
  console.log("Server is running on port 8080 properly!!");
});
