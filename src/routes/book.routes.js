const express = require('express');
const router = express.Router();
const Book = require('../models/book.model');


//MIDDLEWARE para obtener un libro por ID
async function getBook(req, res, next) {
    let book;
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(404).json({ message: 'Invalid book ID format' }); // Not Found
    }

    try {
        book = await Book.findById(id);
        if (!book) {
            return res.status(404).json({ message: 'Cannot find book' }); // Not Found
        }
    } catch (err) {
        return res.status(500).json({ message: err.message }); // Internal Server Error
    }

    res.book = book;
    next();
}



// Obtener todos los libros
router.get('/', async (req, res) => {
    try {
        const books = await Book.find();
        if (!books.length) {
            return res.status(204).json([]); // No Content
        }
        res.json(books);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

//CRear un nuevo libro
router.post('/', async (req, res) => {
    const { title, author, genre, publishedDate } = req?.body;

    if (!title || !author || !genre || !publishedDate) {
        return res.status(400).json({ message: 'All fields are required' }); // Bad Request
    }

    const book = new Book({
        title,
        author,
        genre,
        publishedDate,
    });

    try {
        const newBook = await book.save();
        console.log('New book created:', newBook);
        res.status(201).json(newBook); // Created
    } catch (err) {
        res.status(400).json({ message: err.message }); // Bad Request
    }
});


// Obtener un libro por ID
router.get('/:id', getBook, (req, res) => {
    res.json(res.book);
});


// Actualizar un libro por ID (reemplazo completo)
router.put('/:id', getBook, async (req, res) => {
    const { title, author, genre, publishedDate } = req?.body;

    if (!title || !author || !genre || !publishedDate) {
        return res.status(400).json({ message: 'All fields are required' }); // Bad Request
    }

    const book = res.book;

    book.title = title || book.title;
    book.author = author || book.author;
    book.genre = genre || book.genre;
    book.publishedDate = publishedDate || book.publishedDate;

    try {
        const updatedBook = await book.save();
        res.json(updatedBook);
    } catch (err) {
        res.status(400).json({ message: err.message }); // Bad Request
    }
});


// Actualizar un libro por ID (reemplazo parcial)
router.patch('/:id', getBook, async (req, res) => {
    const { title, author, genre, publishedDate } = req?.body;

    if (!title && !author && !genre && !publishedDate) {
        return res.status(400).json({ message: 'At least one field is required to update' }); // Bad Request
    }

    const book = res.book;

    book.title = title || book.title;
    book.author = author || book.author;
    book.genre = genre || book.genre;
    book.publishedDate = publishedDate || book.publishedDate;

    try {
        const updatedBook = await book.save();
        res.json(updatedBook);
    } catch (err) {
        res.status(400).json({ message: err.message }); // Bad Request
    }
});


// Eliminar un libro por ID
router.delete('/:id', getBook, async (req, res) => {

    const book = res.book;
    try {
        await book.deleteOne({ _id: book._id });
        res.json({ message: 'Deleted Book' });
    } catch (err) {
        res.status(500).json({ message: err.message }); // Internal Server Error
    }
});


module.exports = router;