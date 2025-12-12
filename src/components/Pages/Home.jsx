import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Home.css";

export default function Home({ setCartCount, selectedParentCategory, selectedSubCategory, searchText }) {

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchProducts = async () => {
    const res = await api.get("/api/products");
    if (res.data.success) {
      setAllProducts(res.data.products);
      applyFilters(res.data.products);
    }
  };

  const applyFilters = (list) => {
    let filtered = list;

    if (selectedParentCategory) {
      filtered = filtered.filter(
        (p) =>
          p.parent_category &&
          p.parent_category.toLowerCase() === selectedParentCategory.toLowerCase()
      );
    }

    if (selectedSubCategory) {
      filtered = filtered.filter(
        (p) => p.category.toLowerCase() === selectedSubCategory.toLowerCase()
      );
    }

    if (searchText) {
      const s = searchText.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          p.category.toLowerCase().includes(s) ||
          p.parent_category.toLowerCase().includes(s)
      );
    }

    setProducts(filtered);
  };

  const addToCart = async (productId) => {
    await api.post("/api/cart/add", {
      user_id: user.id,
      product_id: productId
    });

    const res = await api.get(`/api/cart/${user.id}`);
    setCartCount(res.data.cart.length);

    toast.success("Added to cart!");
  };

  const addToWishlist = async (productId) => {
    const res = await api.post("/api/wishlist/add", {
      user_id: user.id,
      product_id: productId
    });

    if (!res.data.success && res.data.message === "Item already in wishlist") {
      toast.warning("Item already in wishlist!");
      return;
    }

    toast.success("Added to wishlist!");
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFilters(allProducts);
  }, [selectedParentCategory, selectedSubCategory, searchText]);

  return (
    <div className="home-container">
      {products.length === 0 ? (
        <h3 className="no-products">No such product found</h3>
      ) : (
        <div>
          <h1>Products</h1>
          <div className="product-grid">
            {products.map((p) => (
              <div className="product-card" key={p.id}>
                <img src={p.image} alt={p.name} className="product-image" />

                <h3>{p.name}</h3>
                <p>{p.category}</p>
                <p><b>₹{p.price}</b></p>

                <div className="product-actions">
                  <button onClick={() => addToCart(p.id)}>Add to Cart</button>
                  <button onClick={() => addToWishlist(p.id)}>Wishlist</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
