// routes/quizSubmit.js
import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// POST /quizzes/:quizId/submit
router.post("/:quizId/submit", async (req, res) => {
  const { quizId } = req.params;
  const { userId, answers } = req.body;

  // Defensive: kiểm tra payload cơ bản
  if (!quizId) return res.status(400).json({ error: "Missing quizId" });
  if (typeof userId === "undefined") return res.status(400).json({ error: "Missing userId" });
  if (!Array.isArray(answers)) return res.status(400).json({ error: "Answers must be an array" });

  try {
    const pool = await getPool();

    // Lấy danh sách câu hỏi thật
    const questionsQuery = await pool.request()
      .input("quizId", sql.Int, parseInt(quizId, 10))
      .query(`
        SELECT 
          ID AS QuestionID,
          QuizID,
          Question,
          Options,
          CorrectIndex as correctIndex
        FROM QuizQuestions
        WHERE QuizID = @quizId
      `);

    // Ensure we parse options and keep correctIndex as number
    const questions = questionsQuery.recordset.map(q => ({
      ...q,
      Options: (() => {
        try {
          return JSON.parse(q.Options);
        } catch (e) {
          return [];
        }
      })(),
      correctIndex: typeof q.correctIndex === "number" ? q.correctIndex : parseInt(q.correctIndex, 10)
    }));

    let correct = 0;

    // So sánh đáp án người dùng (defensive: convert indices to numbers)
    answers.forEach(userAns => {
      if (!userAns || typeof userAns.QuestionID === "undefined") return;
      const q = questions.find(x => x.QuestionID === userAns.QuestionID);
      if (!q) return;

      const userIndex = typeof userAns.answerIndex === "number"
        ? userAns.answerIndex
        : parseInt(userAns.answerIndex, 10);

      if (!Number.isNaN(userIndex) && userIndex === q.correctIndex) correct++;
    });

    const total = questions.length || 0;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    // Lưu kết quả
    await pool.request()
      .input("userId", sql.NVarChar, userId)
.input("quizId", sql.NVarChar, quizId)

      .input("score", sql.Int, score)
      .input("correct", sql.Int, correct)
      .input("total", sql.Int, total)
      .query(`
        INSERT INTO QuizResults (UserID, QuizID, Score, Correct, Total, SubmittedAt)
        VALUES (@userId, @quizId, @score, @correct, @total, GETDATE())
      `);

    res.json({ Score: score, Correct: correct, Total: total });

  } catch (err) {
    console.error("Submit quiz error:", err);
    // Trả lỗi rõ ràng hơn cho client (vẫn giữ status 500)
    res.status(500).json({ error: "Submit quiz failed", details: err.message });
  }
});

export default router;
