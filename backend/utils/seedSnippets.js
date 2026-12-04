const Snippet = require("../models/Snippet");

const starterSnippets = [
  {
    title: "Express CORS with credentials",
    language: "JavaScript",
    code: `const cors = require("cors");\n\napp.use(cors({\n  origin: process.env.CLIENT_URL,\n  credentials: true,\n}));`,
    bugFixNote: "Wildcard origins cannot be used with credentialed requests. Allow the exact client origin instead.",
    tags: ["express", "cors", "api"]
  },
  {
    title: "MongoDB case-insensitive search",
    language: "JavaScript",
    code: `const escapeRegex = (value) => value.replace(/[.*+?^\\\${}()|[\\]\\\\]/g, "\\\\$&");\n\nconst results = await User.find({\n  name: { $regex: escapeRegex(query), $options: "i" },\n});`,
    bugFixNote: "Escape user input before building a regex so punctuation is treated literally, not as a pattern.",
    tags: ["mongodb", "search", "regex"]
  },
  {
    title: "Reusable React debounce hook",
    language: "JavaScript",
    code: `import { useEffect, useState } from "react";\n\nexport function useDebouncedValue(value, delay = 300) {\n  const [debounced, setDebounced] = useState(value);\n\n  useEffect(() => {\n    const timer = setTimeout(() => setDebounced(value), delay);\n    return () => clearTimeout(timer);\n  }, [value, delay]);\n\n  return debounced;\n}`,
    bugFixNote: "Cancel the pending timer on updates and unmount to prevent stale searches from winning.",
    tags: ["react", "hooks", "performance"]
  },
  {
    title: "Find duplicate email addresses",
    language: "SQL",
    code: `SELECT LOWER(email) AS normalized_email, COUNT(*) AS occurrences\nFROM users\nGROUP BY LOWER(email)\nHAVING COUNT(*) > 1\nORDER BY occurrences DESC;`,
    bugFixNote: "Group normalized addresses to catch duplicates that differ only by letter casing.",
    tags: ["sql", "database", "duplicates"]
  },
  {
    title: "Clean empty values from a dictionary",
    language: "Python",
    code: `def clean_values(data):\n    return {\n        key: value\n        for key, value in data.items()\n        if value is not None and value != ""\n    }\n\nprofile = clean_values(profile)`,
    bugFixNote: "Remove empty strings and None values without accidentally dropping valid values such as 0 or False.",
    tags: ["python", "dict", "cleanup"]
  },
  {
    title: "Center content with CSS Grid",
    language: "CSS",
    code: `.page {\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n}`,
    bugFixNote: "Grid place-items centers on both axes; give the container a viewport-based minimum height.",
    tags: ["css", "grid", "layout"]
  }
];

async function seedSnippets(userId) {
  return Snippet.insertMany(starterSnippets.map((snippet) => ({ ...snippet, user: userId })));
}

module.exports = seedSnippets;
