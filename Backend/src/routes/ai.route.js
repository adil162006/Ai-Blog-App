import express from 'express';
import { generateBlogPost } from '../controllers/ai.controller.js';
import { protectRoute } from '../middleware/auth.middleware.js';
import { arcjetProtection } from '../middleware/arcjet.middleware.js';



const router = express.Router();
router.use(arcjetProtection);

router.post("/generate",protectRoute,generateBlogPost);


export default router;
