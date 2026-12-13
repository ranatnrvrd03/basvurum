const express = require("express");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});
const applicationsRouter = require("./routes/applications");

app.use("/applications", applicationsRouter);
module.exports = app;