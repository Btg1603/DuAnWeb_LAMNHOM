// routes/lessons.js
import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

/* ===============================
   GET ALL LESSONS or by courseId
================================ */
router.get("/", async (req, res) => {
  try {
    const { courseId } = req.query;
    const pool = await getPool();

    const result = courseId
      ? await pool
          .request()
          .input("courseId", sql.NVarChar, courseId)
          .query(
            "SELECT * FROM Lessons WHERE courseId = @courseId ORDER BY [order]"
          )
      : await pool
          .request()
          .query("SELECT * FROM Lessons ORDER BY courseId, [order]");

    res.json(result.recordset); // Trả nguyên Unicode
  } catch (err) {
    console.error("Lessons GET error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   GET LESSON BY ID
================================ */
router.get("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("SELECT * FROM Lessons WHERE id = @id");

    if (!result.recordset.length)
      return res.status(404).send("Không tìm thấy bài học");

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("Lessons GET/:id error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   CREATE LESSON
================================ */
router.post("/", async (req, res) => {
  const { courseId, order, title, videoUrl } = req.body;

  if (!courseId || !title)
    return res.status(400).send("Dữ liệu không hợp lệ");

  try {
    const pool = await getPool();

    // Tạo ID
    const newid = await pool
      .request()
      .query("SELECT CONVERT(NVARCHAR(50), NEWID()) AS id");
    const lessonId = newid.recordset[0].id;

    // Insert
    await pool
      .request()
      .input("id", sql.NVarChar, lessonId)
      .input("courseId", sql.NVarChar, courseId)
      .input("order", sql.Int, order ?? 0)
      .input("title", sql.NVarChar, title)
      .input("videoUrl", sql.NVarChar, videoUrl || "")
      .query(
        `INSERT INTO Lessons (id, courseId, [order], title, videoUrl)
         VALUES (@id, @courseId, @order, @title, @videoUrl)`
      );

    // Lấy lại bài học vừa tạo
    const result = await pool
      .request()
      .input("id", sql.NVarChar, lessonId)
      .query("SELECT * FROM Lessons WHERE id = @id");

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("Lessons POST error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   UPDATE LESSON
================================ */
router.put("/:id", async (req, res) => {
  const { courseId, order, title, videoUrl } = req.body;

  try {
    const pool = await getPool();

    await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .input("courseId", sql.NVarChar, courseId)
      .input("order", sql.Int, order ?? 0)
      .input("title", sql.NVarChar, title)
      .input("videoUrl", sql.NVarChar, videoUrl || "")
      .query(
        `UPDATE Lessons
         SET courseId=@courseId, [order]=@order, title=@title, videoUrl=@videoUrl
         WHERE id=@id`
      );

    const result = await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("SELECT * FROM Lessons WHERE id=@id");

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("Lessons PUT error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   DELETE LESSON
================================ */
router.delete("/:id", async (req, res) => {
  try {
    const pool = await getPool();

    await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("DELETE FROM Lessons WHERE id=@id");

    res.send("Xóa bài học thành công");
  } catch (err) {
    console.error("Lessons DELETE error:", err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
