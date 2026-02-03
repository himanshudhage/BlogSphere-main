const express = require("express");
const { verifyUser } = require("../middleware/user.mid");
const { generateBlogContent } = require("../controllers/ai.controller");

const router = express.Router();

router.post("/generate-blog", verifyUser, generateBlogContent);

module.exports = router;

