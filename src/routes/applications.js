const express = require("express");
const pool = require("../db");

const router = express.Router();

const STATUSES = ["applied", "interview", "offer", "rejected"];

router.post("/", async (req, res) => {
  const { company, position, status, applied_at, job_url, notes } = req.body;

  if (!company || !position) {
    return res.status(400).json({ error: "company ve position zorunludur" });
  }

  if (status && !STATUSES.includes(status)) {
    return res.status(400).json({ error: "Geçersiz status" });
  }

  const result = await pool.query(
    `INSERT INTO applications (company, position, status, applied_at, job_url, notes)
     VALUES ($1, $2, COALESCE($3, 'applied'), COALESCE($4, CURRENT_DATE), $5, $6)
     RETURNING *`,
    [company, position, status, applied_at, job_url, notes]
  );

  res.status(201).json(result.rows[0]);
});

router.get("/", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM applications ORDER BY applied_at DESC, id DESC"
  );

  res.json(result.rows);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Geçersiz id" });
  }

  const result = await pool.query("SELECT * FROM applications WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Başvuru bulunamadı" });
  }

  res.json(result.rows[0]);
});

module.exports = router;