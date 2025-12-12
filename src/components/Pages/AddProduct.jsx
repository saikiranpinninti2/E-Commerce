import React, { useState } from "react";
import api from "../../api";
import { toast } from "react-toastify";
import "./AddProduct.css";   // <-- import CSS

export default function AddProduct() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("");
  const [parentCategory, setParentCategory] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const adminId = user?.id;

  const handleAdd = async () => {
    if (!name || !price || !image) {
      toast.warning("Name, price and image are required");
      return;
    }

    try {
      const res = await api.post("/api/products", {
        adminId,
        name,
        description,
        price,
        image,
        category,
        parentCategory,
      });

      if (res.data.success) {
        toast.success("Product added!");
        setName("");
        setDescription("");
        setPrice("");
        setImage("");
        setCategory("");
        setParentCategory("");
      }
    } catch {
      toast.error("Error adding product");
    }
  };

  return (
    <div className="add-container">
      <h2>Add Product</h2>

      <input type="text" placeholder="Product Name"
        value={name} onChange={(e) => setName(e.target.value)} />

      <input type="text" placeholder="Parent Category"
        value={parentCategory} onChange={(e) => setParentCategory(e.target.value)} />

      <input type="text" placeholder="Sub Category"
        value={category} onChange={(e) => setCategory(e.target.value)} />

      <textarea placeholder="Description"
        value={description} onChange={(e) => setDescription(e.target.value)} />

      <input type="number" placeholder="Price"
        value={price} onChange={(e) => setPrice(e.target.value)} />

      <input type="text" placeholder="Image URL"
        value={image} onChange={(e) => setImage(e.target.value)} />

      <button onClick={handleAdd}>Add Product</button>
    </div>
  );
}
