import express from "express";
import {
  createBlog,
  getAllBlogs,
  getBlogsByCategorySlug,
  updateBlog,
  deleteBlog,
} from "../controllers/blog.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router(); 

// router.use(arcjetProtection);

// Blog routes
router.get("/", getAllBlogs); // Get all blogs
router.post("/", protectRoute, createBlog); // Create blog (auth required)
router.get("/:slug", getBlogsByCategorySlug); // Get blogs by category slug or single blog by ID
router.put("/:id", protectRoute, updateBlog); // Update blog (author only)
router.delete("/:id", protectRoute, deleteBlog); // Delete blog (author only)

export default router;
