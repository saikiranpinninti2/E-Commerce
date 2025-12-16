import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Checkout.css";

export default function Checkout({ onNavigate, setCartCount }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [payment, setPayment] = useState("COD");
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const a = await api.get(`/api/addresses/${user.id}`);
    setAddresses(a.data.addresses || []);
    const c = await api.get(`/api/cart/${user.id}`);
    setCartItems(c.data.cart || []);
  };


const placeOrder = async () => {
  if (!selectedAddress) return toast.warning("Please Select an address");
  if (!payment) return toast.warning("Select payment");

  try {
    const total = cartItems.reduce(
      (s, i) => s + i.price * i.quantity,
      0
    );

    const res = await api.post("/api/orders/create", {
      user_id: user.id,
      items: cartItems.map(i => ({
        product_id: i.product_id,
        quantity: i.quantity,
        price: i.price
      })),
      total_amount: total,
      payment_method: payment,
      address_id: selectedAddress
    });

    if (res.data.success) {
      toast.success("Order Placed Successfully!");

      const c = await api.get(`/api/cart/${user.id}`);
      setCartCount(c.data.cart.length);

      onNavigate("orderSummary", { orderId: res.data.order_id });
    }
  } catch (err) {
    console.error(err);

    //SHOW BACKEND ERROR MESSAGE
    const msg =
      err.response?.data?.message ||
      "Unable to place order. Please try again.";

    toast.error(msg);
  }
};


  return (
    <div className="checkout" >
     <h1>Checkout</h1>
    <div className="checkout-page">
      <aside className="checkout-left">
        <h3>Order Summary</h3>
        {cartItems.map(i => (
          <div className="summary-row" key={i.id}>
            <img src={i.image} alt="" />
            <div>
              <p>{i.name}</p>
              <p>Qty: {i.quantity}</p>
            </div>
            <div className="price">₹{i.price * i.quantity}</div>
          </div>
        ))}
        <div className="summary-total">
          <b>Total: ₹{cartItems.reduce((s,i) => s + i.price * i.quantity, 0)}</b>
        </div>
      </aside>

      <div className="checkout-right">
        <section className="checkout-section">
          <h3>Select Address</h3>
          {addresses.length === 0 && <p>No addresses — add one in Profile</p>}
          {addresses.map(a => (
            <div key={a.id}
              className={`address-card ${selectedAddress === a.id ? "selected" : ""}`}
              onClick={() => setSelectedAddress(a.id)}
            >
              <p><b>{a.name}</b> - {a.phone}</p>
              <p>{a.address_line}</p>
              <p>{a.pincode}</p>
            </div>
          ))}
        </section>

        <section className="checkout-section">
          <h3>Payment</h3>
          <label><input type="radio" checked={payment === "COD"} onChange={() => setPayment("COD")} /> Cash on Delivery</label><br/>
          <label><input type="radio" checked={payment === "UPI"} onChange={() => setPayment("UPI")} /> UPI / Wallet</label><br/>
          <label><input type="radio" checked={payment === "Card"} onChange={() => setPayment("Card")} /> Card</label>
        </section>

        <button className="place-order-btn" onClick={placeOrder}>Place Order</button>
      </div>
    </div>
    </div>
  );
}
