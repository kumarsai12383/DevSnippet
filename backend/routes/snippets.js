const express = require("express");
const mongoose = require("mongoose");
const Snippet = require("../models/Snippet");
const requireAuth = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeSnippet(body) {
  const { title, language, code, bugFixNote = "", tags = [] } = body;
  if (typeof title !== "string" || !title.trim() || title.trim().length > 120) {
    return { error: "Title is required and must be 120 characters or fewer." };
  }
  if (
    typeof language !== "string" ||
    !language.trim() ||
    language.trim().length > 40
  ) {
    return {
      error: "Language is required and must be 40 characters or fewer.",
    };
  }
  if (typeof code !== "string" || !code.trim() || code.length > 50000) {
    return {
      error: "Code is required and must be 50,000 characters or fewer.",
    };
  }
  if (typeof bugFixNote !== "string" || bugFixNote.length > 1000) {
    return { error: "Bug-fix note must be 1,000 characters or fewer." };
  }
  if (
    !Array.isArray(tags) ||
    tags.length > 30 ||
    tags.some((tag) => typeof tag !== "string")
  ) {
    return { error: "Tags must be a list of up to 30 strings." };
  }
  return {
    value: {
      title: title.trim(),
      language: language.trim(),
      code,
      bugFixNote: bugFixNote.trim(),
      tags: [
        ...new Set(
          tags
            .map((tag) => tag.trim().replace(/^#/, "").toLowerCase())
            .filter(Boolean),
        ),
      ],
    },
  };
}

router.get("/", async (req, res, next) => {
  try {
    const { search, language, tag, favorite, sort } = req.query;
    const query = { user: req.user._id };
    if (language) query.language = language;
    if (tag) query.tags = String(tag).replace(/^#/, "").toLowerCase();
    if (favorite === "true") query.isFavorite = true;
    if (search) {
      const safeSearch = escapeRegex(String(search));
      query.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { bugFixNote: { $regex: safeSearch, $options: "i" } },
        { tags: { $regex: safeSearch.replace(/^#/, ""), $options: "i" } },
      ];
    }
    const ordering =
      sort === "favorites"
        ? { isFavorite: -1, createdAt: -1 }
        : { createdAt: -1 };
    const snippets = await Snippet.find(query).sort(ordering).lean();
    return res.json({ snippets });
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = normalizeSnippet(req.body);
    if (parsed.error) return res.status(400).json({ message: parsed.error });
    const snippet = await Snippet.create({
      ...parsed.value,
      user: req.user._id,
    });
    return res.status(201).json({ snippet });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid snippet id." });
    const parsed = normalizeSnippet(req.body);
    if (parsed.error) return res.status(400).json({ message: parsed.error });
    const snippet = await Snippet.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      parsed.value,
      { new: true, runValidators: true },
    );
    if (!snippet)
      return res.status(404).json({ message: "Snippet not found." });
    return res.json({ snippet });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/favorite", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid snippet id." });
    const snippet = await Snippet.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!snippet)
      return res.status(404).json({ message: "Snippet not found." });
    snippet.isFavorite = !snippet.isFavorite;
    await snippet.save();
    return res.json({ snippet });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid snippet id." });
    const snippet = await Snippet.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!snippet)
      return res.status(404).json({ message: "Snippet not found." });
    return res.json({ message: "Snippet deleted." });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
