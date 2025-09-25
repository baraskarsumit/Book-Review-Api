const Book = require('../models/book');
const Review = require('../models/review');
const paginate = require('../utils/paginate');

const addBook = async (req, res) => {
    try {
        const book = await Book.create(req.body);
        res.status(201).json(book);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const getBooks = async (req, res) => {
    const { page = 1, limit = 10, author, genre } = req.query;
    const filter = {};
    if (author) filter.author = new RegExp(author, 'i');
    if (genre) filter.genre = new RegExp(genre, 'i');

    const booksQuery = Book.find(filter);
    const books = await paginate(booksQuery, page, limit);
    res.json(books);
};

const getBookById = async (req, res) => {
    const book = await Book.findById(req.params.id).populate({
        path: 'reviews',
        populate: { path: 'user', select: 'username' }
    });

    if (!book) return res.status(404).json({ message: 'Book not found' });

    const avgRating = book.reviews.length 
        ? (book.reviews.reduce((a, r) => a + r.rating, 0) / book.reviews.length).toFixed(2) 
        : 0;
    res.json({ ...book.toObject(), averageRating: avgRating });
};

const searchBooks = async (req, res) => {
    const { q } = req.query;
    const books = await Book.find({
        $or: [
            { title: { $regex: q, $options: 'i' } },
            { author: { $regex: q, $options: 'i' } }
        ]
    });
    res.json(books);
};

module.exports = { addBook, getBooks, getBookById, searchBooks };
