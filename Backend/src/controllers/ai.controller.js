import { generateContent } from "../services/ai.service.js";

export const generateBlogPost = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ message: "Prompt is required" });
    }

    // ✅ Call the correct function from your service
    const blogData = await generateContent(prompt);

    res.status(200).json(blogData); // send AI-generated blog JSON to frontend
  } catch (err) {
    console.error("Error generating blog post:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
