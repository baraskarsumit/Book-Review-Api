const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bookSchema = new Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  description: String,
  publishedDate: Date,
  genre: String
}, { timestamps: true });

// ✅ Safe model definition
const Book = mongoose.models.Book || mongoose.model('Book', bookSchema);

module.exports = Book;
