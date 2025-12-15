import React, { useEffect, useState } from "react";
import api from "../../api";
import "./Wishlist.css";
import { toast } from "react-toastify";

export default function Wishlist({ setCartCount }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const [items, setItems] = useState([]);

  const fetchWishlist = async () => {
    const res = await api.get(`/api/wishlist/${user.id}`);
    if (res.data.success) {
      setItems(res.data.wishlist);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeItem = async (wishlistId) => {
    await api.delete(`/api/wishlist/remove/${wishlistId}`);
    toast.success("Removed from wishlist");
    fetchWishlist();
  };

  const addToCart = async (item) => {
    await api.post("/api/cart/add", {
      user_id: user.id,
      product_id: item.product_id
    });

    const res = await api.get(`/api/cart/${user.id}`);
    setCartCount(res.data.cart.length);

    await api.delete(`/api/wishlist/remove/${item.wishlist_id}`);

    toast.success("Moved to cart");
    fetchWishlist();
  };

  return (
    <div className="wishlist-container">
      <h1>My Wishlist</h1>
{items.length === 0 ? (
        <p className="no-products">No items in Wishlist</p>
      ) : (
      <div className="wishlist-grid">
        {items.map((item) => (
          <div key={item.wishlist_id} className="wishlist-card">

            <img src={item.image} className="wishlist-img" alt="" />

            <div
              className="wishlist-remove-btn"
              onClick={() => removeItem(item.wishlist_id)}
            >
              ✕
            </div>

            <div className="wishlist-info">
              <h3>{item.name}</h3>

              <div className="wishlist-price-row">
                <span className="wishlist-new">₹{item.price}</span>
              </div>

              <button 
                onClick={() => addToCart(item)}
                disabled={item.availability == 0}
                className={item.availability == 0 ? "btn-disabled" : "wishlist-add-btn"}
              >
                {item.availability == 0 ? "Out of Stock" : "Add to Cart"}
              </button>

            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
