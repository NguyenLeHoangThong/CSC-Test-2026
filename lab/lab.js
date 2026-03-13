import express from "express";
import fs from "fs";

const server = express();

// Express Middleware: Security log middleware
const securityMiddleware = (req, res, next) => {
  console.log(`[System Log] - Method: ${req.method}, URL: ${req.url}`);
  next();
};
server.use(securityMiddleware);

// Built-in request middleware
server.use(express.json());

// RESTFul API: Add a new book
server.post("/books", (req, res) => {
  const { title, author } = req.body;
  const books = JSON.parse(fs.readFileSync("./books.json"));

  const newBook = {
    id: Date.now(),
    title: title,
    author: author,
  };

  books.push(newBook);

  fs.writeFileSync("./books.json", JSON.stringify(books));

  res.status(201).json(newBook);
});

// RESTFul API: Get all books / filter by author
server.get("/books", (req, res) => {
  const author = req.query.author;
  const books = JSON.parse(fs.readFileSync("./books.json"));

  if (!author) {
    return res.json(books);
  }

  const result = books.filter((book) => book.author === author);
  res.json(result);
});

// RESTFul API: Update title of a book
server.patch("/books/:id", (req, res) => {
  const id = req.params.id;
  const { title } = req.body;

  const books = JSON.parse(fs.readFileSync("./books.json"));
  const book = books.find((item) => item.id.toString() === id);

  if (!book) {
    return res.status(404).json("Book does not exist!");
  }

  book.title = title;

  fs.writeFileSync("./books.json", JSON.stringify(books));

  res.json(book);
});

// RESTFul API: Delete a book
server.delete("/books/:id", (req, res) => {
  const id = req.params.id;

  const books = JSON.parse(fs.readFileSync("./books.json"));
  const index = books.findIndex((item) => item.id.toString() === id);

  if (index === -1) {
    return res.status(404).json("Book does not exist!");
  }

  books.splice(index, 1);

  fs.writeFileSync("./books.json", JSON.stringify(books));

  res.json("Delete successfully");
});

server.listen(8000);
