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

  const [priceRange, setPriceRange] = useState({
    min: 0,
    max: 0
  });

  const [inStock, setInStock] = useState(false);
  const [sortPrice, setSortPrice] = useState("");

  const fetchProducts = async () => {
    try {
      const res = await api.get("/api/products");
      if (res.data.success) {
        setAllProducts(res.data.products);

        const prices = res.data.products.map(p => Number(p.price));
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);

        setPriceRange({ min: minPrice, max: maxPrice });
        applyFilters(res.data.products);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const applyFilters = (list) => {
    let filtered = [...list];

    if (selectedParentCategory) {
      filtered = filtered.filter(
        p =>
          p.parent_category &&
          p.parent_category.toLowerCase() ===
            selectedParentCategory.toLowerCase()
      );
    }

    if (selectedSubCategory) {
      filtered = filtered.filter(
        p =>
          p.category &&
          p.category.toLowerCase() === selectedSubCategory.toLowerCase()
      );
    }

    if (searchText) {
      const s = searchText.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.name.toLowerCase().includes(s) ||
          p.category.toLowerCase().includes(s)
      );
    }

    filtered = filtered.filter(
      p =>
        Number(p.price) >= priceRange.min &&
        Number(p.price) <= priceRange.max
    );

    if (inStock) {
      filtered = filtered.filter(p => p.availability > 0);
    }

    if (sortPrice === "low-high") {
      filtered.sort((a, b) => a.price - b.price);
    }
    if (sortPrice === "high-low") {
      filtered.sort((a, b) => b.price - a.price);
    }

    setProducts(filtered);
  };

  //  ADD TO CART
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

    //ADD TO WISHLIST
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

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFilters(allProducts);
  }, [
    selectedParentCategory,
    selectedSubCategory,
    searchText,
    priceRange,
    inStock,
    sortPrice
  ]);

  return (
    <div className="home-container">
      <div className="home-wrapper">

        {/*FILTER SIDEBAR */}
        <div className="home-sidebar">
          <h4>Filters</h4>

          {/* PRICE RANGE */}
          <div className="price-range">
            <div className="range-values">
            <label>Price Range : </label>
              ₹{priceRange.min} – ₹{priceRange.max}
            </div><br/>
            Min Price:
            <input
              type="range"
              min={Math.min(...allProducts.map(p => Number(p.price)), 0)}
              max={Math.max(...allProducts.map(p => Number(p.price)), 0)}
              value={priceRange.min}
              onChange={(e) =>
                setPriceRange(prev => ({
                  ...prev,
                  min: Math.min(Number(e.target.value), prev.max)
                }))
              }
            />
           Max Price:
            <input
              type="range"
              min={Math.min(...allProducts.map(p => Number(p.price)), 0)}
              max={Math.max(...allProducts.map(p => Number(p.price)), 0)}
              value={priceRange.max}
              onChange={(e) =>
                setPriceRange(prev => ({
                  ...prev,
                  max: Math.max(Number(e.target.value), prev.min)
                }))
              }
            />
          </div>

          <label className="stock-filter">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
            />
            In Stock Only
          </label>

          <label>Sort By Price : </label>
          <select
            value={sortPrice}
            onChange={(e) => setSortPrice(e.target.value)}
          >
            <option value="">None</option>
            <option value="low-high">Low to High</option>
            <option value="high-low">High to Low</option>
          </select>

          <button
            className="clear-filter-btn"
            onClick={() => {
              const prices = allProducts.map(p => Number(p.price));
              setPriceRange({
                min: Math.min(...prices, 0),
                max: Math.max(...prices, 0)
              });
              setInStock(false);
              setSortPrice("");
            }}
          >
            Clear Filters
          </button>
        </div>

      
        <div className="home-content">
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

      </div>
    </div>
  );
}
