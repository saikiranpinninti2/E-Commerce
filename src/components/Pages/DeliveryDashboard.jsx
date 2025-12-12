import React, { useEffect, useState } from "react";
import api from "../../api";
import "./Delivery.css";

export default function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);

  // DEFINE STEPS HERE (FIX)
  const steps = ["Ordered", "Shipped", "Out for Delivery", "Delivered"];

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    const res = await api.get("/api/delivery/orders");
    if (res.data.success) setOrders(res.data.orders);
    else setOrders([]);
  };

  const updateStatus = async (orderId, currentStatus) => {
    const index = steps.indexOf(currentStatus);
    if (index === -1 || index === steps.length - 1) return;

    const nextStatus = steps[index + 1];

    await api.put("/api/delivery/update-status", {
      order_id: orderId,
      status: nextStatus,
    });

    loadOrders();
  };

  return (
    <div className="delivery-page">
      <h2>Delivery Dashboard</h2>

      {/* NO ORDERS */}
      {orders.length === 0 && (
        <div className="no-delivery-orders">
          <h3>No orders to deliver</h3>
        </div>
      )}

      {/* ORDERS LIST */}
      {orders.map((o) => {
        const nextStep =
          steps[steps.indexOf(o.status) + 1] || null;

        return (
          <div className="delivery-card" key={o.id}>
            <p><b>Order #{o.id}</b></p>
            <p>Customer: {o.firstname} {o.lastname}</p>
            <p>Phone:+91 {o.phone}</p>
            <p>Address: {o.address_line}, {o.pincode}</p>

            {/* TRACKING TIMELINE */}
          <p>Status: {o.status}</p> 

            {/*ACTION BUTTON */}
            {nextStep ? (
              <button
                className="status-btn"
                onClick={() => updateStatus(o.id, o.status)}
              >
                Mark as “{nextStep}”
              </button>
            ) : (
              <p className="delivered-text">Order Delivered</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
