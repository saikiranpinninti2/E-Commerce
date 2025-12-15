import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Cart.css";

export default function Cart({ onNavigate, setCartCount }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const [items, setItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  const fetchCart = async () => {
    const res = await api.get(`/api/cart/${user.id}`);

    if (res.data.success) {
      setItems(res.data.cart);
      setCartCount(res.data.cart.length);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (id, qty) => {
    if (qty < 1) return;

    await api.put("/api/cart/update", { id, quantity: qty });
    fetchCart();
  };

  const removeItem = async (id) => {
    await api.delete(`/api/cart/remove/${id}`);
    toast.success("Item removed from cart")
    fetchCart();
  };

  const handleCheckout = () => {
   

    const selectedProducts = items.filter((i) =>
      selectedItems.includes(i.id)
    );

    onNavigate("checkout", { selectedProducts });
  };

  return (
    <div className="cart-page">
      <h1>My Cart</h1>

      {items.length === 0 ? (
        <p className="no-products">Your Cart is Empty</p>
      ) : (
        <>
          <div className="cart-grid">
            {items.map((item) => (
              <div className="cart-card" key={item.id}>

                <img src={item.image} alt="" className="cart-img" />

                <div
                  className="cart-remove-btn"
                  onClick={() => removeItem(item.id)}
                >
                  ✕
                </div>

                <div className="cart-info">
                  <h3>{item.name}</h3>
                  <p className="cart-category">
                    {item.parent_category} → <b>{item.category}</b>
                  </p>
                 
                  <p className="cart-price">₹{item.price}</p>

                  <div className="cart-qty-controls">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.availability}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-footer">
            <button className="checkout-bottom-btn" onClick={handleCheckout}>
              Checkout Selected Items
            </button>
          </div>
        </>
      )}
    </div>
  );
}
