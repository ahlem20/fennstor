const Note = require("../models/Note");

exports.addNote = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const { content, authorName = "Staff", authorRole = "user" } = req.body;

    if (!storeId || !content || !String(content).trim()) {
      return res.status(400).json({ error: "storeId and content are required" });
    }

    const note = await Note.create({
      storeId: String(storeId),
      content: String(content).trim(),
      authorName,
      authorRole,
    });

    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getNotesByStore = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const notes = await Note.find({ storeId: String(storeId) }).sort({ createdAt: -1 }).lean();
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id).lean();
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json({ message: "Note deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
