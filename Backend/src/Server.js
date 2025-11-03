import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import { connectDB } from "./lib/db.js";
import { ENV } from "./lib/env.js";

// Import routes
import authRoutes from "./routes/auth.route.js";
import blogRoutes from "./routes/blog.route.js";
import reviewRoutes from "./routes/review.route.js";
import aiRoutes from "./routes/ai.route.js";

const app = express();
const PORT = ENV.PORT || 3000;

// Middleware
app.use(morgan("dev")); // Logging middleware
app.use(express.json({ limit: "5mb" }));
app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }));
app.use(cookieParser());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/posts", blogRoutes);       // /api/posts & /api/posts/:slug
app.use("/api", reviewRoutes);           // /api/posts/:postId/reviews
app.use("/api/ai", aiRoutes);            // /api/ai/generate

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Start server after DB connection
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port: ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to DB:", err);
    process.exit(1);
  });
