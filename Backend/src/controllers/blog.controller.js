import cloudinary from "../lib/cloudinary.js";
import Blog from "../models/Blog.js";
import slugify from "slugify";
import User from "../models/User.js";

export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate('author', 'fullName email') // match your User schema fields
      .sort({ createdAt: -1 }); // newest first
    res.status(200).json(blogs);
  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};




// Create a new blog
export const createBlog = async (req, res) => {
  try {
    const { title, content, excerpt, category, tags, coverImage, images, published } = req.body;
    const authorId = req.user._id; // from protectRoute

    // Handle coverImage upload if file is provided
    let uploadedCoverImage = coverImage || null;
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      uploadedCoverImage = result.secure_url;
    }

    // Ensure tags is an array
    const tagArray = Array.isArray(tags) ? tags : [];

    // Create blog
    const newBlog = new Blog({
      title,
      content,
      excerpt,
      category,
      tags: tagArray,
      coverImage: uploadedCoverImage,
      images: images || [],
      author: authorId,
      published: published || false, // draft by default
    });

    await newBlog.save();

    res.status(201).json(newBlog);
  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


export const getBlogsByCategorySlug = async (req, res) => {
  try {
    const { slug } = req.params; // e.g., "web-development" or blog ID

    // Try to find by slug first, then by _id
    let blogs = await Blog.find({ slug: slug })
      .populate("author", "fullName email")
      .sort({ createdAt: -1 });

    // If not found by slug, try category matching
    if (blogs.length === 0) {
      blogs = await Blog.find({ category: { $regex: new RegExp(slug, "i") } })
        .populate("author", "fullName email")
        .sort({ createdAt: -1 });
    }

    // If still not found, try finding by MongoDB ObjectId
    if (blogs.length === 0 && /^[0-9a-fA-F]{24}$/.test(slug)) {
      const blog = await Blog.findById(slug).populate("author", "fullName email");
      if (blog) {
        blogs = [blog];
      }
    }

    res.status(200).json(blogs.length === 1 ? blogs[0] : blogs);
  } catch (error) {
    console.error("Error fetching blogs by category slug:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
export const updateBlog = async (req, res) => {
  try {
    const blogId = req.params.id;
    const { title, content, excerpt, category, tags, coverImage, images, published } = req.body;
    const userId = req.user._id;
    const isAdmin = req.user.isAdmin; // optional, if you have admin flag in User

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    // Only author or admin can update
    if (blog.author.toString() !== userId.toString() && !isAdmin) {
      return res.status(403).json({ message: "Forbidden: Not allowed to update this blog" });
    }

    // Update fields if provided
    if (title) blog.title = title;
    if (content) blog.content = content;
    if (excerpt) blog.excerpt = excerpt;
    if (category) blog.category = category;
    if (Array.isArray(tags)) blog.tags = tags;
    if (typeof published === "boolean") blog.published = published;

    // Handle coverImage upload
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      blog.coverImage = result.secure_url;
    } else if (coverImage) {
      blog.coverImage = coverImage;
    }

    if (images) blog.images = images;

    await blog.save();
    res.status(200).json(blog);
  } catch (error) {
    console.error("Error updating blog:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};


export const deleteBlog = async (req, res) => {
  try {
    const blogId = req.params.id;
    const userId = req.user._id;

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    // Only author can delete
    if (blog.author.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Forbidden: Not allowed to delete this blog" });
    }

    await Blog.findByIdAndDelete(blogId);
    res.status(200).json({ message: "Blog deleted successfully" });
  } catch (error) {
    console.error("Error deleting blog:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};