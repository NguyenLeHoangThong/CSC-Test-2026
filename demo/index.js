import express from "express";
import fs from "fs";

const server = express();

let countRequest = 0;

// Express Middleware: Log url middleware
const logUrlMiddleware = (req, res, next) => {
  console.log("URL: ", req.url);
  next();
};
server.use(logUrlMiddleware);

const countRequestMiddleware = (req, res, next) => {
  console.log(countRequest++);
  next();
};

// Express Middleware: Count request middleware
server.use(countRequestMiddleware);

// Built-in request middleware
server.use(express.json());

// RESTFul API: Get all products
server.get("/products", (req, res) => {
  const brand = req.query.brand;
  const products = JSON.parse(fs.readFileSync("./data.json")); // => Read a file content

  if (!brand) {
    return res.json(products);
  }

  const result = products.filter((item) => item.brand === brand);
  res.json(result);
});

server.get("/products/:id", (req, res) => {
  const id = req.params.id;
  const products = JSON.parse(fs.readFileSync("./data.json"));
  const result = products.find((item) => item.id.toString() === id);

  if (!result) {
    return res.status(404).json("Not found");
  }

  res.json(result);
});

server.post("/products", (req, res) => {
  const body = req.body;
  const products = JSON.parse(fs.readFileSync("./data.json"));

  products.push({
    ...body,
    id: products.length + 1,
  });

  fs.writeFileSync("./data.json", JSON.stringify(products)); // => Write content into a file

  res.status(201).json("Succesfully");
});

server.listen(8000);
