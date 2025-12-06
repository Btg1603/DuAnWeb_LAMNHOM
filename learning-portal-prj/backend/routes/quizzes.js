// routes/quizzes.js
import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

/* ===============================
   GET ALL QUIZZES
   (id, courseId, title)
================================ */
router.get("/", async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool.request()
      .query("SELECT * FROM Quizzes ORDER BY id");

    res.json(result.recordset);
  } catch (err) {
    console.error("Quizzes GET error:", err);
    res.status(500).send("Lỗi server");
  }
});

/* ===============================
   GET QUIZ DETAIL + QUESTIONS
================================ */
router.get("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    const quizId = req.params.id;

    // Lấy quiz
    const quiz = await pool.request()
      .input("id", sql.NVarChar, quizId)
      .query("SELECT * FROM Quizzes WHERE id = @id");

    if (!quiz.recordset.length)
      return res.status(404).send("Không tìm thấy quiz");

    // Lấy câu hỏi
    const questions = await pool.request()
      .input("quizId", sql.NVarChar, quizId)
      .query("SELECT id, question, options, correctIndex FROM QuizQuestions WHERE quizId = @quizId ORDER BY id");

    const parsed = questions.recordset.map(q => ({
      id: q.id,
      question: q.question,
      options: JSON.parse(q.options),
      correctIndex: q.correctIndex
    }));

    res.json({
      ...quiz.recordset[0],
      questions: parsed,
    });
  } catch (err) {
    console.error("Quizzes GET/:id error:", err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
