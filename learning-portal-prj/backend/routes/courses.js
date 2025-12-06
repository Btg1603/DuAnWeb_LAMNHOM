import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

/* ===============================
   GET ALL COURSES
================================ */
router.get("/", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM Courses");
    res.json(result.recordset);
  } catch (err) {
    console.error("Courses GET error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   GET COURSE BY ID
================================ */
router.get("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("SELECT * FROM Courses WHERE id = @id");

    if (!result.recordset.length)
      return res.status(404).send("Không tìm thấy khóa học");

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("Courses GET/:id error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   ADMIN — CREATE COURSE
================================ */
router.post("/", async (req, res) => {
  const { title, description, thumbnail } = req.body;

  if (!title) return res.status(400).send("Thiếu tiêu đề khóa học");

  try {
    const pool = await getPool();

    // Tạo GUID trong SQL
    const idResult = await pool
      .request()
      .query("SELECT CONVERT(NVARCHAR(50), NEWID()) AS newId");
    const newId = idResult.recordset[0].newId;

    await pool
      .request()
      .input("id", sql.NVarChar, newId)
      .input("title", sql.NVarChar, title)
      .input("description", sql.NVarChar, description || "")
      .input("thumbnail", sql.NVarChar, thumbnail || "")
      .query(`
        INSERT INTO Courses (id, title, description, thumbnail)
        VALUES (@id, @title, @description, @thumbnail)
      `);

    res.status(201).json({ id: newId, message: "Tạo khóa học thành công" });
  } catch (err) {
    console.error("Courses POST error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   ADMIN — UPDATE COURSE
================================ */
router.put("/:id", async (req, res) => {
  const { title, description, thumbnail } = req.body;

  try {
    const pool = await getPool();
    await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .input("title", sql.NVarChar, title)
      .input("description", sql.NVarChar, description || "")
      .input("thumbnail", sql.NVarChar, thumbnail || "")
      .query(`
        UPDATE Courses
        SET title = @title,
            description = @description,
            thumbnail = @thumbnail
        WHERE id = @id
      `);

    res.send("Cập nhật khóa học thành công");
  } catch (err) {
    console.error("Courses PUT error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   ADMIN — DELETE COURSE
================================ */
router.delete("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("DELETE FROM Courses WHERE id = @id");

    res.send("Xóa khóa học thành công");
  } catch (err) {
    console.error("Courses DELETE error:", err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
