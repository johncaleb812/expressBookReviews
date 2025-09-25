const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require("axios");

// helper function to check if user already exists
const doesExist = (username) => {
  return users.some((user) => user.username === username);
};

// Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!doesExist(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  res.send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  res.send(books[isbn]);
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const authorParam = req.params.author;
  const keys = Object.keys(books);
  const matched = [];

  for (let isbn of keys) {
    const book = books[isbn];
    if (book && book.author && book.author.toLowerCase() === authorParam.toLowerCase()) {
      matched.push({ isbn: isbn, ...book });
    }
  }

  if (matched.length > 0) {
    return res.status(200).json(matched);
  } else {
    return res.status(404).json({ message: "No books found for this author" });
  }
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const titleParam = req.params.title;
  const keys = Object.keys(books);
  const matched = [];

  for (let isbn of keys) {
    const book = books[isbn];
    if (book && book.title && book.title.toLowerCase() === titleParam.toLowerCase()) {
      matched.push({ isbn: isbn, ...book });
    }
  }

  if (matched.length > 0) {
    return res.status(200).json(matched);
  } else {
    return res.status(404).json({ message: "No books found with this title" });
  }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (book) {
    return res.status(200).json(book.reviews);
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});


// ------------------ TASK 10 ------------------
// Get the book list available in the shop using async-await with Axios
public_users.get('/async/books', async (req, res) => {
  try {
    const response = await axios.get("https://u422003829-5000.theianext-0-labs-prod-misc-tools-us-east-0.proxy.cognitiveclass.ai/"); // Call existing route
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books", error: err.message });
  }
});

// ------------------ TASK 11 ------------------
// Get book details based on ISBN using Promise callbacks with Axios
public_users.get('/async/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  axios.get(`https://u422003829-5000.theianext-0-labs-prod-misc-tools-us-east-0.proxy.cognitiveclass.ai/isbn/${isbn}`)
    .then(response => {
      return res.status(200).json(response.data);
    })
    .catch(err => {
      return res.status(500).json({ message: "Error fetching book by ISBN", error: err.message });
    });
});

// ------------------ TASK 12 ------------------
// Get book details based on Author using async-await with Axios
public_users.get('/async/author/:author', async (req, res) => {
  const author = req.params.author;
  try {
    const response = await axios.get(`https://u422003829-5000.theianext-0-labs-prod-misc-tools-us-east-0.proxy.cognitiveclass.ai/author/${author}`);
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching books by author", error: err.message });
  }
});

// ------------------ TASK 13 ------------------
// Get book details based on Title using Promise callbacks with Axios
public_users.get('/async/title/:title', (req, res) => {
  const title = req.params.title;
  axios.get(`https://u422003829-5000.theianext-0-labs-prod-misc-tools-us-east-0.proxy.cognitiveclass.ai/title/${title}`)
    .then(response => {
      return res.status(200).json(response.data);
    })
    .catch(err => {
      return res.status(500).json({ message: "Error fetching books by title", error: err.message });
    });
});

module.exports.general = public_users;
