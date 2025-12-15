import React, { useEffect, useState } from "react";
import api from "../../api";
import "./Delivery.css";

export default function DeliveryDashboard({ pageProps,onNavigate }) {
  const filter = pageProps?.filter || "Assigned";

  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);

  const steps = ["Ordered", "Shipped", "Out for Delivery", "Delivered"];

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [orders, filter]);

  const loadOrders = async () => {
    const res = await api.get("/api/delivery/orders");
    setOrders(res.data.success ? res.data.orders : []);
  };

  const applyFilter = () => {
    const today = new Date();

    let filtered = orders;

    if (filter === "Pending")
      filtered = orders.filter(o => o.status !== "Delivered");

    else if (filter === "TotalDelivered")
      filtered = orders.filter(o => o.status === "Delivered");

    else if (filter === "InProgress")
      filtered = orders.filter(o => o.status === "Out for Delivery");

    else if (filter === "DeliveredToday")
      filtered = orders.filter(o => {
        if (o.status !== "Delivered" || !o.updated_at) return false;
        const dt = new Date(o.updated_at);
        return (
          dt.getFullYear() === today.getFullYear() &&
          dt.getMonth() === today.getMonth() &&
          dt.getDate() === today.getDate()
        );
      });

    setFilteredOrders(filtered);
  };

  const updateStatus = async (orderId, currStatus) => {
    const idx = steps.indexOf(currStatus);
    if (idx === -1 || idx === steps.length - 1) return;

    const nextStatus = steps[idx + 1];

    await api.put("/api/delivery/update-status", {
      order_id: orderId,
      status: nextStatus,
    });

    loadOrders();
  };

  return (
    <div className="delivery-page">
     <button className="backbtn" onClick={() => onNavigate("deliveryHome")}
      > ⇽Back to Home
     </button>
      <h2> Orders – {filter}</h2>

      {filteredOrders.length === 0 && (
        <div className="no-delivery-orders">
          <h3>No orders found</h3>
        </div>
      )}

      {filteredOrders.map((o) => {
        const next =
          steps[steps.indexOf(o.status) + 1] || null;

        return (
          <div className="delivery-card" key={o.id} >
          
            <button className="orderview" 
             onClick={() => onNavigate("orderSummary", { orderId: o.id })}
              >
              <b>Order Details </b>              
            </button>

            <p><b>Order #{o.id}</b></p>
            <p><b>Customer:</b> {o.firstname} {o.lastname}</p>
            <p><b>Phone:</b> +91 {o.phone}</p>
            <p><b>Address:</b> {o.address_line}, {o.pincode}</p>
            <p><b>Payment Mode:</b> {o.payment_method}</p>
            
            <p><b>Status:</b> {o.status}</p>

            {next ? (
              <button
                className="status-btn"
                onClick={() => updateStatus(o.id, o.status)}
              >
                Mark as "{next}"
              </button>
            ) : (
              <p className="delivered-text"><b>Order Delivered</b></p>
            )}
            
          </div>
          
        );
      })}
      
    </div>
  );
}
