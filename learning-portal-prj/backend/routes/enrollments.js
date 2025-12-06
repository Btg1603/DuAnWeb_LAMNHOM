// routes/enrollments.js
import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// GET enrollments (optionally filter by userId or courseId)
router.get("/", async (req, res) => {
  try {
    const { userId, courseId } = req.query;
    const pool = await getPool();
    let q;
    if (userId) q = await pool.request().input("userId", sql.NVarChar, userId).query("SELECT * FROM Enrollments WHERE userId = @userId");
    else if (courseId) q = await pool.request().input("courseId", sql.NVarChar, courseId).query("SELECT * FROM Enrollments WHERE courseId = @courseId");
    else q = await pool.request().query("SELECT * FROM Enrollments ORDER BY enrolledAt DESC");

    res.json(q.recordset);
  } catch (err) {
    console.error("Enrollments GET error:", err);
    res.status(500).send("Lỗi server");
  }
});

// POST enroll (create)
router.post("/", async (req, res) => {
  const { userId, courseId } = req.body;
  if (!userId) return res.status(400).send("userId required");

  try {
    const pool = await getPool();
    const idResult = await pool.request().query("SELECT CONVERT(NVARCHAR(50), NEWID()) AS newId");
    const newId = idResult.recordset[0].newId;

    await pool.request()
      .input("id", sql.NVarChar, newId)
      .input("userId", sql.NVarChar, userId)
      .input("courseId", sql.NVarChar, courseId || null)
      .input("enrolledAt", sql.DateTime, new Date())
      .query(`INSERT INTO Enrollments (id, userId, courseId, enrolledAt) VALUES (@id, @userId, @courseId, @enrolledAt)`);

    const created = (await pool.request().input("id", sql.NVarChar, newId).query("SELECT * FROM Enrollments WHERE id=@id")).recordset[0];
    res.status(201).json(created);
  } catch (err) {
    console.error("Enrollments POST error:", err);
    res.status(500).send("Lỗi server");
  }
});

// DELETE unenroll
router.delete("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request().input("id", sql.NVarChar, req.params.id).query("DELETE FROM Enrollments WHERE id=@id");
    res.send("Hủy ghi danh thành công");
  } catch (err) {
    console.error("Enrollments DELETE error:", err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
