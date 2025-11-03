import express from "express";
import {
  addReview,
  getReviewsByPostId,
} from "../controllers/review.controller.js";

import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();

router.use(arcjetProtection);

// Get all reviews for a specific post
router.get("/posts/:postId/reviews", getReviewsByPostId);

// Add a review to a post (auth required)
router.post("/posts/:postId/reviews", protectRoute, addReview);

export default router;
