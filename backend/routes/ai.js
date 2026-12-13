const express = require("express");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");

const router = express.Router();
const languages = [
  "JavaScript",
  "TypeScript",
  "Python",
  "SQL",
  "CSS",
  "Bash",
  "HTML",
  "Java",
  "C#",
  "C++",
  "C",
  "Go",
  "Rust",
  "Ruby",
  "PHP",
  "Swift",
  "Kotlin",
  "R",
  "Scala",
  "Perl",
  "Lua",
];
const exhaustedMessage = "You have used all 5 AI generation credits.";
const systemPrompt =
  "You are a senior software engineer organizing a personal code snippet and bug-fix vault. Analyze the provided code snippet and return a concise title, the exact programming language, a practical 1-2 sentence bug-fix note explaining what bug or problem it solves, and 3-5 lowercase searchable tags. Never include markdown or extra commentary.";

router.use(requireAuth);

function isValidMetadata(metadata) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata))
    return false;
  const titleWords =
    typeof metadata.title === "string"
      ? metadata.title.trim().split(/\s+/)
      : [];
  return (
    titleWords.length >= 3 &&
    titleWords.length <= 7 &&
    metadata.title.length <= 120 &&
    languages.includes(metadata.language) &&
    typeof metadata.bugFixNote === "string" &&
    metadata.bugFixNote.trim().length > 0 &&
    metadata.bugFixNote.length <= 1000 &&
    Array.isArray(metadata.tags) &&
    metadata.tags.length >= 3 &&
    metadata.tags.length <= 5 &&
    metadata.tags.every(
      (tag) => typeof tag === "string" && tag.trim().length > 0,
    )
  );
}

function normalizeTags(tags) {
  return [
    ...new Set(
      tags
        .map((tag) => tag.trim().toLowerCase().replace(/#/g, ""))
        .filter(Boolean),
    ),
  ].slice(0, 5);
}

router.post("/generate-metadata", async (req, res, next) => {
  try {
    const code = req.body?.code;
    if (
      typeof code !== "string" ||
      code.trim().length < 5 ||
      code.trim().length > 10000
    ) {
      return res.status(400).json({
        message:
          "Code must contain between 5 and 10,000 non-whitespace characters.",
      });
    }

    const endpoint = process.env.AZURE_FOUNDRY_ENDPOINT;
    const apiKey = process.env.AZURE_FOUNDRY_API_KEY;
    if (!endpoint?.trim() || !apiKey?.trim()) {
      return res
        .status(503)
        .json({ message: "AI service is not configured on the server." });
    }

    let user = await User.findById(req.user.id);
    if (!user)
      return res.status(401).json({ message: "Session is no longer valid." });
    if (
      user.aiCredits === undefined ||
      user.aiCredits === null ||
      user.$isDefault("aiCredits")
    ) {
      const defaultCredits = Number(process.env.DEFAULT_AI_CREDITS) || 5;
      user =
        (await User.findOneAndUpdate(
          { _id: req.user.id, aiCredits: null },
          { $set: { aiCredits: defaultCredits } },
          { new: true, runValidators: true },
        )) || (await User.findById(req.user.id));
      if (!user)
        return res.status(401).json({ message: "Session is no longer valid." });
    }
    if (user.aiCredits <= 0) {
      return res
        .status(403)
        .json({ message: exhaustedMessage, creditsRemaining: 0 });
    }

    const baseUrl = endpoint
      .trim()
      .replace(/\/+$/, "")
      .replace(/\/openai\/v1$/i, "");
    let response;
    try {
      response = await fetch(`${baseUrl}/openai/v1/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify({
          model: process.env.AZURE_FOUNDRY_DEPLOYMENT || "gpt-4.1-mini",
          temperature: 0.2,
          max_tokens: 350,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: code },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "snippet_metadata",
              strict: true,
              schema: {
                type: "object",
                additionalProperties: false,
                required: ["title", "language", "bugFixNote", "tags"],
                properties: {
                  title: {
                    type: "string",
                    description: "An action-oriented title of 3 to 7 words.",
                  },
                  language: { type: "string", enum: languages },
                  bugFixNote: {
                    type: "string",
                    description:
                      "One or two sentences explaining the problem or pitfall this snippet solves.",
                  },
                  tags: {
                    type: "array",
                    minItems: 3,
                    maxItems: 5,
                    items: { type: "string" },
                  },
                },
              },
            },
          },
        }),
      });
    } catch (_error) {
      return res.status(502).json({
        message: "AI service could not be reached. Please try again later.",
      });
    }

    if (!response.ok) {
      const message =
        response.status === 429
          ? "AI service is busy. Please try again shortly."
          : "AI service could not generate metadata. Please check the server configuration and try again.";
      return res.status(502).json({ message });
    }

    let completion;
    try {
      completion = await response.json();
    } catch (_error) {
      return res.status(502).json({
        message: "AI service returned an invalid response. Please try again.",
      });
    }

    const content = completion?.choices?.[0]?.message?.content;
    let metadata;
    try {
      metadata = typeof content === "string" ? JSON.parse(content) : null;
    } catch (_error) {
      return res.status(502).json({
        message: "AI service returned invalid metadata. Please try again.",
      });
    }

    if (!isValidMetadata(metadata)) {
      return res.status(502).json({
        message: "AI service returned invalid metadata. Please try again.",
      });
    }

    const tags = normalizeTags(metadata.tags);
    if (tags.length < 3) {
      return res.status(502).json({
        message: "AI service returned invalid metadata. Please try again.",
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user.id, aiCredits: { $gt: 0 } },
      { $inc: { aiCredits: -1 } },
      { new: true },
    );
    if (!updatedUser) {
      return res
        .status(403)
        .json({ message: exhaustedMessage, creditsRemaining: 0 });
    }

    return res.json({
      title: metadata.title.trim(),
      language: metadata.language,
      bugFixNote: metadata.bugFixNote.trim(),
      tags,
      creditsRemaining: updatedUser.aiCredits,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
