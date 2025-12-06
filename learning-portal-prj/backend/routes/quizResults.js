import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// GET /quizResults?userId=xxx
router.get("/", async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  try {
    const pool = await getPool();

    const results = await pool.request()
      .input("userId", sql.NVarChar, userId)
      .query(`
        SELECT 
          QR.id,
          QR.userId,
          QR.quizId,
          QR.score,
          QR.correct,
          QR.total,
          QR.submittedAt,
          Q.title AS quizTitle,
          C.title AS courseTitle,
          C.id AS courseId
        FROM QuizResults QR
        LEFT JOIN Quizzes Q ON QR.quizId = Q.id
        LEFT JOIN Courses C ON Q.courseId = C.id
        WHERE QR.userId = @userId
        ORDER BY QR.submittedAt DESC
      `);

    res.json(results.recordset);
  } catch (err) {
    console.error("❌ Error fetching quiz results:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

export default router;
