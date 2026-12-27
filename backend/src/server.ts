
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import authRoutes from "./modules/auth/auth.routes.js";
import projectRoutes from "./modules/projects/project.routes.js";
import requirementRoutes from "./modules/requirements/requirement.routes.js";
dotenv.config();

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Parse JSON requests
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TestForge AI Backend is running!",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/projects", projectRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`TestForge AI Backend running on port ${PORT}`);
});

app.use("/api/projects", projectRoutes);
app.use("/api", requirementRoutes);