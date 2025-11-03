import Blog from "../models/Blog.js";
import Review from "../models/Review.js";


export const getReviewsByPostId = async (req, res) => {
  try {
    const { postId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ blog: postId, isDeleted: false })
      .populate("author", "fullName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Nest replies
    const reviewsMap = {};
    const topLevelReviews = [];

    reviews.forEach(review => {
      review.replies = [];
      reviewsMap[review._id] = review;
      if (!review.parent) topLevelReviews.push(review);
    });

    reviews.forEach(review => {
      if (review.parent) {
        const parentReview = reviewsMap[review.parent];
        if (parentReview) parentReview.replies.push(review);
      }
    });

    const total = await Review.countDocuments({ blog: postId, isDeleted: false });

    res.status(200).json({
      reviews: topLevelReviews,
      page,
      totalPages: Math.ceil(total / limit),
      totalReviews: total,
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
// POST /posts/:postId/reviews
export const addReview = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, parent } = req.body; // parent is optional for replies
    const userId = req.user._id; // from protectRoute middleware

    // Check if blog exists
    const blog = await Blog.findById(postId);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    // Create new review
    const newReview = new Review({
      blog: postId,
      author: userId,
      content,
      parent: parent || null, // top-level if null
    });

    await newReview.save();

    // Populate author info before returning
    await newReview.populate("author", "fullName email");

    res.status(201).json(newReview);
  } catch (error) {
    console.error("Error adding review:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

