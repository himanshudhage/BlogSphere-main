const multer = require("multer");
const path = require("path");
const PostModel = require("../models/PostModel");
const config = require("../config");


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.uploadPath);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      file.fieldname + "_" + Date.now() + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
});


const createPost = async (req, res) => {
  try {
    await PostModel.create({
      title: req.body.title,
      description: req.body.description,
      file: req.file.filename,
      email: req.body.email,
      username: req.username,
      category: req.body.category || "technology",
    });
    res.json("Success");
  } catch (err) {
    res.status(500).json({ error: err.message || "Error creating post" });
  }
};


const getPosts = async (req, res) => {
  try {
    const posts = await PostModel.find();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message || "Error fetching posts" });
  }
};


const getPostsByCategory = async (req, res) => {
  try {
    const category = req.params.category;
    const posts = await PostModel.find({ category: category.toLowerCase() });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message || "Error fetching posts by category" });
  }
};


const getPostById = async (req, res) => {
  try {
    const id = req.params.id;
    const post = await PostModel.findById({ _id: id });
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json(post);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message || "Error fetching post" });
  }
};


const editPost = async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = {
      title: req.body.title,
      description: req.body.description,
    };

    if (req.body.category) {
      updateData.category = req.body.category;
    }

    const result = await PostModel.findByIdAndUpdate({ _id: id }, updateData);
    if (!result) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json("Success");
  } catch (err) {
    res.status(500).json({ error: err.message || "Error updating post" });
  }
};


const deletePost = async (req, res) => {
  try {
    const result = await PostModel.findByIdAndDelete({ _id: req.params.id });
    if (!result) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json("Success");
  } catch (err) {
    res.status(500).json({ error: err.message || "Error deleting post" });
  }
};


const commentPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, user, timestamp } = req.body;

    const post = await PostModel.findById(id);
    if (!post) return res.status(404).send("Post not found");

    post.comments.push({ text, user, timestamp });
    await post.save();

    res.json({ comments: post.comments });
  } catch (err) {
    console.log(err);
    res.status(500).send("Error while commenting");
  }
};

module.exports = {
  upload,
  createPost,
  getPosts,
  getPostsByCategory,
  getPostById,
  editPost,
  deletePost,
  commentPost
};
