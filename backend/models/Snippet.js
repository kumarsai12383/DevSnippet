const mongoose = require("mongoose");

const snippetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    language: { type: String, required: true, trim: true, maxlength: 40 },
    code: { type: String, required: true, maxlength: 50000 },
    bugFixNote: { type: String, default: "", trim: true, maxlength: 1000 },
    tags: { type: [String], default: [] },
    isFavorite: { type: Boolean, default: false },
  },
  { timestamps: true },
);

snippetSchema.pre("validate", function normalizeTags() {
  this.tags = [
    ...new Set(
      (this.tags || []).map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    ),
  ];
});

module.exports = mongoose.model("Snippet", snippetSchema);
