const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const Note = require("../models/Note");
const auth = require("../middleware/auth");

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.use(auth);

router.get("/", async (req, res) => {
  const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json(notes);
});

router.post("/", async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });
    const note = await Note.create({ user: req.userId, title, content, tags });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/:id/ai", async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.userId });
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (!note.content.trim())
      return res.status(400).json({ message: "Note has no content to summarize" });

    const prompt = `Summarize this note in one or two sentences and suggest 2 to 4 short lowercase tags.
Reply with ONLY valid JSON in this format: {"summary": "...", "tags": ["...", "..."]}

Title: ${note.title}
Content: ${note.content}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const text = response.text.replace(/```json|```/g, "").trim();
    const result = JSON.parse(text);

    note.summary = result.summary;
    note.tags = [...new Set([...note.tags, ...result.tags])];
    await note.save();

    res.json(note);
  } catch (err) {
    console.error("AI ERROR:", err);
    res.status(500).json({ message: "AI failed: " + (err.message || err) });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;