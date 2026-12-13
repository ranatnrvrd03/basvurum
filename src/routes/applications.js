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

module.exports = router;