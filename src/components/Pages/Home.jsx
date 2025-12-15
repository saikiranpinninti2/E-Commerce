import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Home.css";

export default function Home({
  setCartCount,
  selectedParentCategory,
  selectedSubCategory,
  searchText,
  onNavigate
}) {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  // ---------------- FETCH PRODUCTS ----------------
  const fetchProducts = async () => {
    try {
      const res = await api.get("/api/products");
      if (res.data.success) {
        setAllProducts(res.data.products);
        applyFilters(res.data.products);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- APPLY FILTERS ----------------
  const applyFilters = (list) => {
    let filtered = list;

    if (selectedParentCategory) {
      filtered = filtered.filter(
        (p) =>
          p.parent_category &&
          p.parent_category.toLowerCase() ===
            selectedParentCategory.toLowerCase()
      );
    }

    if (selectedSubCategory) {
      filtered = filtered.filter(
        (p) =>
          p.category &&
          p.category.toLowerCase() === selectedSubCategory.toLowerCase()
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

  // ---------------- ADD TO CART ----------------
  const addToCart = async (productId) => {
    try {
      await api.post("/api/cart/add", {
        user_id: user.id,
        product_id: productId
      });

      const res = await api.get(`/api/cart/${user.id}`);
      setCartCount(res.data.cart.length);

      toast.success("Added to cart!");
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- ADD TO WISHLIST ----------------
  const addToWishlist = async (productId) => {
    try {
      const res = await api.post("/api/wishlist/add", {
        user_id: user.id,
        product_id: productId
      });

      if (!res.data.success && res.data.message === "Item already in wishlist") {
        toast.warning("Item already in wishlist!");
        return;
      }

      toast.success("Added to wishlist!");
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- EFFECTS ----------------
  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFilters(allProducts);
  }, [selectedParentCategory, selectedSubCategory, searchText]);

  // ---------------- UI ----------------
  return (
    <div className="home-container">
      {products.length === 0 ? (
        <h3 className="no-products">No such product found</h3>
      ) : (
        <>
          <h1>Products</h1>

          <div className="product-grid">
            {products.map((p) => (
              <div
                key={p.id}
                className="product-card"
                onClick={() =>
                  onNavigate("productDetails", { product: p })
                }
              >
                <img
                  src={p.image}
                  alt={p.name}
                  className="product-image"
                />

                {/* STOCK STATUS */}
                <p
                  className={`stockupdate ${
                    p.availability === 0
                      ? "out-stock"
                      : p.availability < 5
                      ? "low-stock"
                      : "in-stock"
                  }`}
                >
                  {p.availability === 0
                    ? "Out of Stock"
                    : p.availability < 5
                    ? `Only (${p.availability}) items left`
                    : `In Stock (${p.availability})`}
                </p>

                <h3>{p.name}</h3>
                <p>{p.category}</p>
                <p>
                  <b>₹{p.price}</b>
                </p>

                {/* ACTION BUTTONS */}
                <div className="product-actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(p.id);
                    }}
                    disabled={p.availability === 0}
                    className={p.availability === 0 ? "btn-disable" : ""}
                  >
                    {p.availability === 0
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToWishlist(p.id);
                    }}
                  >
                    Wishlist
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
