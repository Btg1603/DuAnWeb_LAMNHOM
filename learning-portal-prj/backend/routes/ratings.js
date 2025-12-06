// routes/ratings.js
import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// GET ratings (optionally by courseId)
router.get("/", async (req, res) => {
  try {
    const { courseId } = req.query;
    const pool = await getPool();
    const r = courseId
      ? await pool.request().input("courseId", sql.NVarChar, courseId).query("SELECT * FROM Ratings WHERE courseId=@courseId ORDER BY createdAt DESC")
      : await pool.request().query("SELECT * FROM Ratings ORDER BY createdAt DESC");
    res.json(r.recordset);
  } catch (err) {
    console.error("Ratings GET error:", err);
    res.status(500).send("Lỗi server");
  }
});

// POST rating
router.post("/", async (req, res) => {
  const { userId, courseId, rating, comment } = req.body;
  if (!userId || !courseId || typeof rating === "undefined") return res.status(400).send("Dữ liệu không hợp lệ");

  try {
    const pool = await getPool();
    const idResult = await pool.request().query("SELECT CONVERT(NVARCHAR(50), NEWID()) AS newId");
    const newId = idResult.recordset[0].newId;

    await pool.request()
      .input("id", sql.NVarChar, newId)
      .input("userId", sql.NVarChar, userId)
      .input("courseId", sql.NVarChar, courseId)
      .input("rating", sql.Int, rating)
      .input("comment", sql.NVarChar, comment || "")
      .input("createdAt", sql.DateTime, new Date())
      .query(`INSERT INTO Ratings (id, userId, courseId, rating, comment, createdAt) VALUES (@id, @userId, @courseId, @rating, @comment, @createdAt)`);

    const created = (await pool.request().input("id", sql.NVarChar, newId).query("SELECT * FROM Ratings WHERE id=@id")).recordset[0];
    res.status(201).json(created);
  } catch (err) {
    console.error("Ratings POST error:", err);
    res.status(500).send("Lỗi server");
  }
});

// DELETE rating
router.delete("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request().input("id", sql.NVarChar, req.params.id).query("DELETE FROM Ratings WHERE id=@id");
    res.send("Xóa rating thành công");
  } catch (err) {
    console.error("Ratings DELETE error:", err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
