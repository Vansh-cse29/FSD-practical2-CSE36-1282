const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Book Schema
const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    genre: { type: String, required: true },
    publishedYear: { type: Number, required: true }
});

const Book = mongoose.model('Book', bookSchema, 'books');

// CREATE - POST
app.post('/books', async (req, res, next) => {
    try {
        const book = new Book(req.body);
        await book.save();
        res.status(201).json(book);
    } catch (err) {
        next(err);
    }
});

// READ - GET
app.get('/books', async (req, res, next) => {
    try {
        const books = await Book.find();
        res.status(200).json(books);
    } catch (err) {
        next(err);
    }
});

// UPDATE - PUT
app.put('/books/:id', async (req, res, next) => {
    try {
        const book = await Book.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!book) {
            return res.status(404).json({
                message: 'Book not found'
            });
        }

        res.status(200).json(book);
    } catch (err) {
        next(err);
    }
});

// DELETE
app.delete('/books/:id', async (req, res, next) => {
    try {
        const book = await Book.findByIdAndDelete(
            req.params.id
        );

        if (!book) {
            return res.status(404).json({
                message: 'Book not found'
            });
        }

        res.status(200).json({
            message: 'Book deleted successfully'
        });
    } catch (err) {
        next(err);
    }
});

// Error Handling
app.use((err, req, res, next) => {
    const status =
        err.name === 'ValidationError' ||
        err.name === 'CastError' ||
        err.status === 400 ? 400 : 500;

    res.status(status).json({
        message: err.message
    });
});

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/libraryDB')
    .then(() => {
        console.log('MongoDB connected');

        app.listen(3000, () => {
            console.log('Server running on port 3000');
        });
    })
    .catch(err => console.error('Connection failed:', err.message));