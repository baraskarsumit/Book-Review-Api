const Book = require('../models/Book');
const Review = require('../models/Review');
const { validationResult } = require('express-validator');

// POST /api/books — create book (authenticated)
exports.createBook = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { title, author, genre, description } = req.body;
    const book = new Book({
      title,
      author,
      genre,
      description,
      createdBy: req.user.id, // make sure middleware/auth sets req.user.id
    });
    await book.save();
    return res.status(201).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/books — list with pagination and optional filters
exports.getBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filters = {};
    if (req.query.author) filters.author = { $regex: req.query.author, $options: 'i' };
    if (req.query.genre) filters.genre = { $regex: req.query.genre, $options: 'i' };

    const [books, count] = await Promise.all([
      Book.find(filters).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Book.countDocuments(filters),
    ]);

    return res.json({ page, limit, total: count, data: books });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/books/:id — details + average rating + reviews (paginated)
exports.getBookById = async (req, res) => {
  try {
    const bookId = req.params.id;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // compute average rating & review count
    const stats = await Review.aggregate([
      { $match: { book: book._id } },
      {
        $group: {
          _id: '$book',
          avgRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const avgRating = stats.length > 0 ? stats[0].avgRating : 0;
    const reviewCount = stats.length > 0 ? stats[0].reviewCount : 0;

    // fetch reviews with pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ book: book._id })
      .populate('user', 'username email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    return res.json({
      book,
      avgRating,
      reviewCount,
      reviews: { page, limit, data: reviews },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};
