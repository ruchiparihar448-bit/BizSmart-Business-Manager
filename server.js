
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const Product = mongoose.model("Product", {
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0 }
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ name: 1 });
    res.json(products);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

// Add product
app.post("/api/products", async (req, res) => {
  try {
    const { name, price, quantity } = req.body;

    if (!name?.trim() ||
        !Number.isFinite(price) || price < 0 ||
        !Number.isInteger(quantity) || quantity < 0) {
      return res.status(400).json({
        message: "Enter valid product details"
      });
    }

    const product = await Product.create({
      name: name.trim(),
      price,
      quantity
    });

    res.status(201).json(product);
  } catch {
    res.status(500).json({ message: "Could not add product" });
  }
});

// Delete product
app.delete("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted" });
  } catch {
    res.status(400).json({ message: "Invalid product ID" });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running on port 5000");
});
