import React, { useEffect, useState } from "react";
import api from "../../api";
import "./OrderSummary.css";

export default function OrderSummary({ pageParams }) {
  const orderId = pageParams?.orderId;

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) loadOrderDetails(orderId);
  }, [orderId]);

  const loadOrderDetails = async (id) => {
    try {
      const res = await api.get(`/api/order/details/${id}`);

      if (res.data.success) {
        setItems(res.data.order.items);
        setTotal(res.data.order.total_amount);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="order-summary">
        <h2>Loading order details...</h2>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="order-summary">
        <h2>No items found for this order</h2>
      </div>
    );
  }

  return (
    <div className="order-summary">
      <h2>Order Details</h2>
      <p className="order-id">Order ID: #{orderId}</p>

      <div className="order-items">
        {items.map((item, index) => (
          <div className="order-item" key={index}>
            <img src={item.image} alt="" />

            <div>
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>{item.description}</p>
              <p>Quantity: {item.quantity}</p>
              <p>Price: ₹{item.price}</p>
              
            </div>
            
          </div>
        ))}
      </div>
      <h3>Total Amount : ₹{total}</h3>
      
    </div>
  );
}
