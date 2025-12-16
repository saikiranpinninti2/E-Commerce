import React, { useEffect, useState } from "react";
import api from "../api";
import "./AdminOrdersView.css"


export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const admin = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/api/admin/orders", {
        params: { adminId: admin.id }
      });

      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-orders">
      <h2>All Orders</h2>

      {orders.length === 0 ? (
        <p>No orders found</p>
      ) : (
        orders.map(order => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <b>Order ID:</b> #{order.id}
              </div>
              <div>
                <b>Status:</b> {order.status}
              </div>
            </div>

            <div className="order-user">
              <b>User:</b> {order.firstname} {order.lastname}  
              <br />
              <b>Email:</b> {order.email}
            </div>

            <div className="order-meta">
              <b>Payment:</b> {order.payment_method}  
              <br />
              <b>Total:</b> ₹{order.total_amount}
            </div>
            <b>Items:</b>
            <div className="order-items">
              

              {order.items.map(item => (
                <div key={item.product_id} className="order-item">
                  <img src={item.image} alt={item.name} />
                  <div>
                    <p>{item.name}</p>
                    <p>Qty: {item.quantity}</p>
                    <p>₹{item.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
