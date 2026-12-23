const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");
const seedSnippets = require("../utils/seedSnippets");
const UserData = require("../models/UserData");
const Snippet = require("../models/Snippet");

const router = express.Router();

function createToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === "your_jwt_secret_key_here") {
    throw new Error("Set JWT_SECRET in backend/.env before authenticating.");
  }
  return jwt.sign({ sub: userId.toString() }, secret, { expiresIn: "7d" });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    aiCredits: user.aiCredits ?? 5,
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Name is required." });
    }
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters." });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
    });
    try {
      await seedSnippets(user._id);
      await UserData.create({
        user: user._id,
        name: user.name,
        email: user.email,
      });
    } catch (error) {
      await UserData.deleteOne({ user: user._id });
      await Snippet.deleteMany({ user: user._id });
      await User.deleteOne({ _id: user._id });
      throw error;
    }
    return res
      .status(201)
      .json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000)
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.toLowerCase().trim()
        : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res
        .status(401)
        .json({ message: "Email or password is incorrect." });
    }
    await UserData.findOneAndUpdate(
      { user: user._id },
      {
        $setOnInsert: {
          user: user._id,
          name: user.name,
          email: user.email,
        },
      },
      { upsert: true, setDefaultsOnInsert: true },
    );
    return res.json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
