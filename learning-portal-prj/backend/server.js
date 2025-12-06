import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

// IMPORT ROUTES (ESM)
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import coursesRouter from "./routes/courses.js";
import quizzesRouter from "./routes/quizzes.js";
import quizQuestionsRouter from "./routes/quizQuestions.js";
import lessonsRouter from "./routes/lessons.js";
import enrollmentsRouter from "./routes/enrollments.js";
import progressRouter from "./routes/progress.js";
import ratingsRouter from "./routes/ratings.js";
import quizResultsRouter from "./routes/quizResults.js";
import quizSubmitRoutes from "./routes/quizSubmit.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ROUTES
app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/courses", coursesRouter);
app.use("/quizResults", quizResultsRouter);
app.use("/quiz-questions", quizQuestionsRouter);
app.use("/lessons", lessonsRouter);
app.use("/enrollments", enrollmentsRouter);
app.use("/progress", progressRouter);
app.use("/ratings", ratingsRouter);

// QUIZ ROUTES
app.use("/quizzes", quizzesRouter);

// Submit quiz MUST come after quizzesRouter
app.use("/quizzes", quizSubmitRoutes);

app.get("/", (req, res) => {
  res.send("Backend is running...");
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
