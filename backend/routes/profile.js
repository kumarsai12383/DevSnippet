const express = require("express");
const User = require("../models/User");
const UserData = require("../models/UserData");
const requireAuth = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

async function ensureUserData(user) {
  let profile = await UserData.findOne({ user: user._id });
  if (!profile) {
    profile = await UserData.create({
      user: user._id,
      name: user.name,
      email: user.email,
    });
  }
  return profile;
}

function publicProfile(user, profile) {
  return {
    userId: user._id,
    name: profile.name,
    email: profile.email,
    role: profile.role,
    bio: profile.bio,
    location: profile.location,
    website: profile.website,
    aiCredits: user.aiCredits ?? 5,
  };
}

router.get("/", async (req, res, next) => {
  try {
    const profile = await ensureUserData(req.user);
    return res.json({ profile: publicProfile(req.user, profile) });
  } catch (error) {
    return next(error);
  }
});

router.put("/", async (req, res, next) => {
  try {
    const { name, email, role, bio, location, website } = req.body;

    if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
      return res
        .status(400)
        .json({
          message: "Name is required and must be 80 characters or fewer.",
        });
    }
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (typeof role !== "string" || role.trim().length > 60) {
      return res
        .status(400)
        .json({ message: "Role must be 60 characters or fewer." });
    }
    if (typeof bio !== "string" || bio.length > 500) {
      return res
        .status(400)
        .json({ message: "Bio must be 500 characters or fewer." });
    }
    if (typeof location !== "string" || location.length > 100) {
      return res
        .status(400)
        .json({ message: "Location must be 100 characters or fewer." });
    }
    if (typeof website !== "string" || website.length > 200) {
      return res
        .status(400)
        .json({ message: "Website must be 200 characters or fewer." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedName = name.trim();
    const user = await User.findOneAndUpdate(
      { _id: req.user._id },
      { name: normalizedName, email: normalizedEmail },
      { new: true, runValidators: true },
    );
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const profile = await UserData.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        name: normalizedName,
        email: normalizedEmail,
        role: role.trim() || "Developer",
        bio: bio.trim(),
        location: location.trim(),
        website: website.trim(),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    return res.json({ profile: publicProfile(user, profile) });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }
    return next(error);
  }
});

module.exports = router;
