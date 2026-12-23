const mongoose = require("mongoose");

const userDataSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    role: {
      type: String,
      default: "Developer",
      trim: true,
      maxlength: 60,
    },
    bio: { type: String, default: "", trim: true, maxlength: 500 },
    location: { type: String, default: "", trim: true, maxlength: 100 },
    website: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { timestamps: true, collection: "userdata" },
);

module.exports = mongoose.model("UserData", userDataSchema);
