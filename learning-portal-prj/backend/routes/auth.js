import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// ==============================
// LOGIN – dùng password TEXT
// ==============================
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("username", sql.NVarChar, username)
      .query("SELECT * FROM Users WHERE username = @username");

    if (result.recordset.length === 0) {
      return res.status(400).send("User không tồn tại");
    }

    const user = result.recordset[0];

    // So sánh password TEXT
    if (user.password !== password) {
      return res.status(400).send("Sai mật khẩu");
    }

    // Trả dữ liệu user về frontend
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      phone: user.phone,
      studentCode: user.studentCode,
      birthday: user.birthday,
      avatar: user.avatar
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Lỗi server");
  }
});

// ==============================
// REGISTER – lưu password TEXT
// ==============================
router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const pool = await getPool();

    await pool
      .request()
      .input("username", sql.NVarChar, username)
      .input("email", sql.NVarChar, email)
      .input("password", sql.NVarChar, password)
      .query(`
        INSERT INTO Users 
        (id, username, email, password, role, firstName, lastName, fullName, phone, studentCode, birthday, avatar)
        VALUES 
        (NEWID(), @username, @email, @password, 'user', '', '', @username, '', '', NULL, '')
      `);

    res.send("Đăng ký thành công");

  } catch (err) {
    console.error(err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
