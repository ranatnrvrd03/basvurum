const express = require("express");
const applicationsRouter = require("./routes/applications");
const authRouter = require("./routes/auth");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);
app.use("/applications", applicationsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint bulunamadı" });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Geçersiz JSON" });
  }

  if (err.code === "22007" || err.code === "22008") {
    return res.status(400).json({ error: "Geçersiz tarih" });
  }

  console.error(err);
  res.status(500).json({ error: "Sunucu hatası" });
});

module.exports = app;