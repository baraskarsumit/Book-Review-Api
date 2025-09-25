const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET /search – search by title or author (case-insensitive)
router.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ msg: 'Search query required' });

    const regex = new RegExp(q, 'i'); // case-insensitive
    const books = await Book.find({
      $or: [{ title: regex }, { author: regex }]
    });

    res.json(books);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
