import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// GET all users
router.get("/", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM Users");
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Lỗi server");
  }
});

// GET user by id
router.get("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("SELECT * FROM Users WHERE id = @id");

    if (!result.recordset.length)
      return res.status(404).send("User không tồn tại");

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).send("Lỗi server");
  }
});

// UPDATE user
router.put("/:id", async (req, res) => {
  const { firstName, lastName, fullName, phone, studentCode, birthday, avatar } =
    req.body;

  try {
    const pool = await getPool();
    await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .input("firstName", sql.NVarChar, firstName)
      .input("lastName", sql.NVarChar, lastName)
      .input("fullName", sql.NVarChar, fullName)
      .input("phone", sql.NVarChar, phone)
      .input("studentCode", sql.NVarChar, studentCode)
      .input("birthday", sql.Date, birthday || null)
      .input("avatar", sql.NVarChar, avatar)
      .query(`
        UPDATE Users SET
          firstName = @firstName,
          lastName = @lastName,
          fullName = @fullName,
          phone = @phone,
          studentCode = @studentCode,
          birthday = @birthday,
          avatar = @avatar
        WHERE id = @id
      `);

    const updated = await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("SELECT * FROM Users WHERE id = @id");

    res.json(updated.recordset[0]);
  } catch (err) {
    res.status(500).send("Lỗi server");
  }
});

// DELETE user
router.delete("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input("id", sql.NVarChar, req.params.id)
      .query("DELETE FROM Users WHERE id = @id");

    res.send("Xoá user thành công");
  } catch (err) {
    res.status(500).send("Lỗi server");
  }
});

export default router;
