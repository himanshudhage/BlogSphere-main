const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const UserModel = require("../models/UserModel");
const PostModel = require("../models/PostModel");


const getCurrentUser = (req, res) => {
  return res.json({ email: req.email, username: req.username });
};


const register = async (req, res) => {
  const userSchema = z.object({
    username: z
      .string()
      .min(3, { message: "Username must be at least 3 characters long" }),
    email: z
      .string()
      .email({ message: "Invalid email address" })
      .transform((email) => email.toLowerCase()),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" }),
  });

  const validatedData = userSchema.safeParse(req.body);

  if (!validatedData.success) {
    return res
      .status(400)
      .json({ errors: validatedData.error.issues.map((err) => err.message) });
  }

  const { username, email, password } = validatedData.data;

  try {
    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ errors: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new UserModel({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({ message: "Signup succeeded", newUser });
  } catch (error) {
    res.status(500).json({ errors: "Error in signup" });
    console.log("Error in signup", error);
  }
};


const login = async (req, res) => {
  const { email, password } = req.body;

  console.log("Login attempt for email:", email);

  try {
    if (!email || !password) {
      return res.status(400).json({ errors: "Email and password are required" });
    }

    const normalizedEmail = email.toLowerCase(); 

    const user = await UserModel.findOne({
      $or: [
        { email: normalizedEmail },
        {
          email: new RegExp(
            `^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            "i"
          ),
        },
      ],
    });

    console.log("User found:", user ? "Yes" : "No");

    if (!user) {
      console.log("No user found with email:", email);
      return res.status(403).json({ errors: "Invalid credentials" });
    }

    console.log("Comparing password...");
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    console.log("Password correct:", isPasswordCorrect);

    if (!isPasswordCorrect) {
      console.log("Password incorrect for user:", email);
      return res.status(403).json({ errors: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        email: user.email,
        username: user.username,
      },
      "jwt-secret-key",
      { expiresIn: "1d" }
    );

    const cookieOptions = {
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
      httpOnly: true, // can't be accessed via js directly
      secure: process.env.NODE_ENV === "production", // true for https only
      sameSite: "Strict", // CSRF attacks
    };

    res.cookie("token", token, cookieOptions);
    res.json("Success");
  } catch (error) {
    res.status(500).json({ errors: "Error in login" });
    console.log("error in login", error);
  }
};


const logout = (req, res) => {
  res.clearCookie("token");
  return res.json("Success");
};

module.exports = {
  getCurrentUser,
  register,
  login,
  logout
};
