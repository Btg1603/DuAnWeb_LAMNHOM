// routes/progress.js
import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// GET progress by user (or all)
router.get("/", async (req, res) => {
  try {
    const { userId, courseId } = req.query;
    const pool = await getPool();
    let r;
    if (userId) r = await pool.request().input("userId", sql.NVarChar, userId).query("SELECT * FROM Progress WHERE userId=@userId ORDER BY completedAt DESC");
    else if (courseId) r = await pool.request().input("courseId", sql.NVarChar, courseId).query("SELECT * FROM Progress WHERE courseId=@courseId ORDER BY completedAt DESC");
    else r = await pool.request().query("SELECT * FROM Progress ORDER BY completedAt DESC");

    res.json(r.recordset);
  } catch (err) {
    console.error("Progress GET error:", err);
    res.status(500).send("Lỗi server");
  }
});

// POST mark completed
router.post("/", async (req, res) => {
  const { userId, courseId, sectionId } = req.body;
  if (!userId || !courseId || typeof sectionId === "undefined") return res.status(400).send("Dữ liệu không hợp lệ");

  try {
    const pool = await getPool();
    const idResult = await pool.request().query("SELECT CONVERT(NVARCHAR(50), NEWID()) AS newId");
    const newId = idResult.recordset[0].newId;

    await pool.request()
      .input("id", sql.NVarChar, newId)
      .input("userId", sql.NVarChar, userId)
      .input("courseId", sql.NVarChar, courseId)
      .input("sectionId", sql.Int, sectionId)
      .input("completedAt", sql.DateTime, new Date())
      .query(`INSERT INTO Progress (id, userId, courseId, sectionId, completedAt) VALUES (@id, @userId, @courseId, @sectionId, @completedAt)`);

    const created = (await pool.request().input("id", sql.NVarChar, newId).query("SELECT * FROM Progress WHERE id=@id")).recordset[0];
    res.status(201).json(created);
  } catch (err) {
    console.error("Progress POST error:", err);
    res.status(500).send("Lỗi server");
  }
});

// DELETE progress entry
router.delete("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request().input("id", sql.NVarChar, req.params.id).query("DELETE FROM Progress WHERE id=@id");
    res.send("Xóa progress thành công");
  } catch (err) {
    console.error("Progress DELETE error:", err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
