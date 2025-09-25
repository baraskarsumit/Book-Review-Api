const Review = require('../models/review');
const Book = require('../models/book');

const addReview = async (req, res) => {
    const { rating, comment } = req.body;
    const bookId = req.params.id;
    const userId = req.user.id;

    const existing = await Review.findOne({ book: bookId, user: userId });
    if (existing) return res.status(400).json({ message: 'You have already reviewed this book' });

    const review = await Review.create({ book: bookId, user: userId, rating, comment });
    await Book.findByIdAndUpdate(bookId, { $push: { reviews: review._id } });

    res.status(201).json(review);
};

const updateReview = async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

    Object.assign(review, req.body);
    await review.save();
    res.json(review);
};

const deleteReview = async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

    await review.remove();
    await Book.findByIdAndUpdate(review.book, { $pull: { reviews: review._id } });

    res.json({ message: 'Review deleted' });
};

module.exports = { addReview, updateReview, deleteReview };
