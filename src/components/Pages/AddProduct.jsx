import React, { useState } from "react";
import api from "../../api";
import { toast } from "react-toastify";
import "./AddProduct.css";   // <-- import CSS

export default function AddProduct({onNavigate}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("");
  const [parentCategory, setParentCategory] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const adminId = user?.id;

  const handleAdd = async (e) => {
    e.preventDefault(); // stop page refresh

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
        toast.success("Product added successfully!");
        onNavigate("adminHome");
      }
    } catch {
      toast.error("Error adding product");
    }
  };

  return (
    <div className="add-container">
      <h2>Add Product</h2>

      <form onSubmit={handleAdd}>
      <input 
            type="text" 
            placeholder="Product Name"
            required
            value={name} 
            onChange={(e) => setName(e.target.value)} 
      />

      <input 
            type="text" 
            placeholder="Parent Category"
            required
            value={parentCategory} 
            onChange={(e) => setParentCategory(e.target.value)} 
      />

      <input 
            type="text" 
            placeholder="Sub Category"
            required
            value={category} 
            onChange={(e) => setCategory(e.target.value)} 
      />

      <textarea 
            placeholder="Description"
            required
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
      />

      <input 
            type="number" 
            placeholder="Price"
            required
            value={price} 
            onChange={(e) => setPrice(e.target.value)} 
      />

      <input 
            type="text" 
            placeholder="Image URL"
            required
            value={image} onChange={(e) => setImage(e.target.value)}
      />
      
     <div className="addProduct-btn">
      <button type="submit"  >Add Product</button>
      <button className="cancel" onClick={() => onNavigate("adminHome")}>Cancel</button>
      </div>
      </form>
    </div>
  );
}
