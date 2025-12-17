import React, { useState } from "react";
import api from "../../api";
import { toast } from "react-toastify";
import "./AddProduct.css";   

export default function AddProduct({onNavigate , product}) {
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(product?.price || "");
  const [availability, setAvailability] = useState(product?.availability || "");
  const [image, setImage] = useState(product?.image || "");
  const [category, setCategory] = useState(product?.category || "");
  const [parentCategory, setParentCategory] = useState(product?.parent_category || "");
  const isEditMode = product && product.id;


  const user = JSON.parse(localStorage.getItem("user"));
  const adminId = user?.id;

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    if (isEditMode) {
      // UPDATE
      await api.put(`/api/products/${product.id}`, {
        adminId,
        name,
        description,
        availability,
        price,
        image,
        category,
        parentCategory,
      });

      toast.success("Product updated successfully!");
    } else {
      // ADD
      await api.post("/api/products", {
        adminId,
        name,
        description,
        price,
        image,
        category,
        parentCategory,
      });

      toast.success("Product added successfully!");
    }

    onNavigate("adminHome");
  } catch {
    toast.error("Operation failed");
  }
};


  return (
    <div className="add-container">
      <h2>{isEditMode ? "Edit Product" : "Add Product"}</h2>

<form onSubmit={handleSubmit}>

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

        {isEditMode && (
    <input
      type="number"
      placeholder="Availability"
      required
      value={availability}
      onChange={(e) => setAvailability(e.target.value)}
    />
  )}

      
      <input 
            type="text" 
            placeholder="Image URL"
            required
            value={image} onChange={(e) => setImage(e.target.value)}
      />
      
     <div className="addProduct-btn">
     <button type="submit">
        {isEditMode ? "Update Product" : "Add Product"}
      </button>

      <button className="cancel" onClick={() => onNavigate("adminHome")}>Cancel</button>
      </div>
      </form>
    </div>
  );
}
