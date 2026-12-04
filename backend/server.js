require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const snippetRoutes = require("./routes/snippets");

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/", (_req, res) => res.send("DevSnippet API is running. Visit /api/health for a health check."));
app.use("/api/auth", authRoutes);
app.use("/api/snippets", snippetRoutes);
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use((error, _req, res, _next) => {
  console.error("API error:", error);
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ message: "Request body must be valid JSON." });
  }
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

const port = Number(process.env.PORT) || 5000;
connectDB()
  .then(() => app.listen(port, () => console.log(`DevSnippet API listening on port ${port}`)))
  .catch((error) => {
    console.error("API startup aborted:", error.message);
    process.exitCode = 1;
  });
