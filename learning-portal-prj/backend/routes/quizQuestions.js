// routes/quizQuestions.js
import express from "express";
import { getPool, sql } from "../db.js";

const router = express.Router();

// GET all questions (optionally filter by quizId ?quizId=...)
router.get("/", async (req, res) => {
  try {
    const { quizId } = req.query;
    const pool = await getPool();
    const q = quizId
      ? await pool.request().input("quizId", sql.NVarChar, quizId)
          .query("SELECT * FROM QuizQuestions WHERE quizId = @quizId ORDER BY id")
      : await pool.request().query("SELECT * FROM QuizQuestions ORDER BY id");

    res.json(q.recordset);
  } catch (err) {
    console.error("QuizQuestions GET error:", err);
    res.status(500).send("Lỗi server");
  }
});

// GET specific question
router.get("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("SELECT * FROM QuizQuestions WHERE id = @id");

    if (!result.recordset.length) return res.status(404).send("Không tìm thấy câu hỏi");
    res.json(result.recordset[0]);
  } catch (err) {
    console.error("QuizQuestions GET/:id error:", err);
    res.status(500).send("Lỗi server");
  }
});

// POST create question
router.post("/", async (req, res) => {
  const { quizId, question, options, correctIndex } = req.body;
  if (!quizId || !question || !Array.isArray(options) || typeof correctIndex !== "number") {
    return res.status(400).send("Dữ liệu không hợp lệ");
  }

  try {
    const pool = await getPool();

    // compute next int id
    const next = await pool.request().query("SELECT ISNULL(MAX(id),0) + 1 AS nextId FROM QuizQuestions");
    const nextId = next.recordset[0].nextId;

    await pool.request()
      .input("id", sql.Int, nextId)
      .input("quizId", sql.NVarChar, quizId)
      .input("question", sql.NVarChar, question)
      .input("options", sql.NVarChar, JSON.stringify(options))
      .input("correctIndex", sql.Int, correctIndex)
      .query(`INSERT INTO QuizQuestions (id, quizId, question, options, correctIndex)
              VALUES (@id, @quizId, @question, @options, @correctIndex)`);

    const created = (await pool.request().input("id", sql.Int, nextId).query("SELECT * FROM QuizQuestions WHERE id = @id")).recordset[0];
    res.status(201).json(created);
  } catch (err) {
    console.error("QuizQuestions POST error:", err);
    res.status(500).send("Lỗi server");
  }
});

// PUT update question
router.put("/:id", async (req, res) => {
  const { question, options, correctIndex } = req.body;

  try {
    const pool = await getPool();
    await pool.request()
      .input("id", sql.Int, req.params.id)
      .input("question", sql.NVarChar, question)
      .input("options", sql.NVarChar, JSON.stringify(options))
      .input("correctIndex", sql.Int, correctIndex)
      .query(`
        UPDATE QuizQuestions SET
          question = @question,
          options = @options,
          correctIndex = @correctIndex
        WHERE id = @id
      `);

    const updated = (await pool.request().input("id", sql.Int, req.params.id).query("SELECT * FROM QuizQuestions WHERE id = @id")).recordset[0];
    res.json(updated);
  } catch (err) {
    console.error("QuizQuestions PUT error:", err);
    res.status(500).send("Lỗi server");
  }
});

// DELETE question
router.delete("/:id", async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request().input("id", sql.Int, req.params.id).query("DELETE FROM QuizQuestions WHERE id = @id");
    res.send("Xóa câu hỏi thành công");
  } catch (err) {
    console.error("QuizQuestions DELETE error:", err);
    res.status(500).send("Lỗi server");
  }
});

export default router;
