const express = require("express");
const { verifyUser } = require("../middleware/user.mid");
const {
  upload,
  createPost,
  getPosts,
  getPostsByCategory,
  getPostById,
  editPost,
  deletePost,
  commentPost
} = require("../controllers/post.controller");

const router = express.Router();

router.post("/create", verifyUser, upload.single('file'), createPost);
router.get("/getposts", getPosts);
router.get("/getpostsbycategory/:category", getPostsByCategory);
router.get("/getpostbyid/:id", getPostById);
router.put("/editpost/:id", editPost);
router.delete("/deletepost/:id", deletePost);
router.post("/commentpost/:id", commentPost);

module.exports = router;

