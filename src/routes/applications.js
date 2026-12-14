const express = require("express");
const pool = require("../db");

const router = express.Router();

const STATUSES = ["applied", "interview", "offer", "rejected"];
const FIELDS = ["company", "position", "status", "applied_at", "job_url", "notes"];
const REQUIRED = ["company", "position", "applied_at"];

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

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
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Geçersiz id" });
  }

  const result = await pool.query("SELECT * FROM applications WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Başvuru bulunamadı" });
  }

  res.json(result.rows[0]);
});

router.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Geçersiz id" });
  }

  const updates = FIELDS.filter((field) => req.body[field] !== undefined);

  if (updates.length === 0) {
    return res.status(400).json({ error: "Güncellenecek alan yok" });
  }

  for (const field of REQUIRED) {
    if (req.body[field] !== undefined && !req.body[field]) {
      return res.status(400).json({ error: `${field} boş olamaz` });
    }
  }

  if (req.body.status !== undefined && !STATUSES.includes(req.body.status)) {
    return res.status(400).json({ error: "Geçersiz status" });
  }

  const setClause = updates.map((field, index) => `${field} = $${index + 1}`).join(", ");
  const values = updates.map((field) => req.body[field]);

  const result = await pool.query(
    `UPDATE applications SET ${setClause}, updated_at = NOW()
     WHERE id = $${updates.length + 1}
     RETURNING *`,
    [...values, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Başvuru bulunamadı" });
  }

  res.json(result.rows[0]);
});

router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: "Geçersiz id" });
  }

  const result = await pool.query("DELETE FROM applications WHERE id = $1", [id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Başvuru bulunamadı" });
  }

  res.status(204).end();
});

module.exports = router;