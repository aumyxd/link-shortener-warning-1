const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory storage (prototype)
const linkStore = {};

app.use(express.json());

// Serve frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Create short link (BACKEND does this)
app.post("/shorten", (req, res) => {
  const { url } = req.body;

  if (!url || (!url.startsWith("http://") && !url.startsWith("https://"))) {
    return res.status(400).json({ error: "Invalid URL" });
  }

  const code = Math.random().toString(36).substring(2, 8);
  linkStore[code] = url;

  res.json({ shortCode: code });
});

// Open short link → warning page
app.get("/s/:code", (req, res) => {
  if (!linkStore[req.params.code]) {
    return res.send("Invalid or expired link");
  }
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Resolve original URL
app.get("/resolve/:code", (req, res) => {
  const originalUrl = linkStore[req.params.code];
  if (!originalUrl) {
    return res.status(404).json({ error: "Not found" });
  }
  res.json({ url: originalUrl });
});

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
