import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js"
import profileRouter from "./routes/user.routes.js"
import resumeUpload from "./routes/resume.routes.js"
import resumeAgentRoutes from "./routes/resumeAgent.routes.js"
import interviewRoutes from "./routes/interview.routes.js"
import jobRoutes from "./routes/jobs.routes.js"
const app = express()

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
}))
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/users", profileRouter)
app.use("/api/v1/resume", resumeUpload)
app.use("/api/v1/agents/resume", resumeAgentRoutes)
app.use("/api/v1/agents/interview", interviewRoutes);
app.use("/api/v1/agents/jobs", jobRoutes)

export default app