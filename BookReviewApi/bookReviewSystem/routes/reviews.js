const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const auth = require('../middlewares/auth');

// POST /books/:id/reviews – Add review
router.post('/:bookId', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const { bookId } = req.params;

    // Ensure only one review per user per book
    const existing = await Review.findOne({ user: req.user.id, book: bookId });
    if (existing) return res.status(400).json({ msg: 'You already reviewed this book' });

    const review = new Review({ user: req.user.id, book: bookId, rating, comment });
    await review.save();

    res.json(review);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// PUT /reviews/:id – Update own review
router.put('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ msg: 'Review not found' });

    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' });
    }

    review.rating = req.body.rating || review.rating;
    review.comment = req.body.comment || review.comment;
    await review.save();

    res.json(review);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// DELETE /reviews/:id – Delete own review
router.delete('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ msg: 'Review not found' });

    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' });
    }

    await review.deleteOne();
    res.json({ msg: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
