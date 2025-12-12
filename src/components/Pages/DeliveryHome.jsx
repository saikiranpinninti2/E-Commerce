import React, { useEffect, useState } from "react";
import api from "../../api";
import "./DeliveryHome.css";

export default function DeliveryHome({ onNavigate }) {
  const [stats, setStats] = useState({
    assigned: 0,
    pending: 0,
    deliveredToday: 0,
    inProgress: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const res = await api.get("/api/delivery/orders");
    if (!res.data.success) return;

    const orders = res.data.orders;

    const today = new Date().toISOString().split("T")[0];

    setStats({
      assigned: orders.length,
      pending: orders.filter(o => o.status !== "Delivered").length,
      deliveredToday: orders.filter(
        o => o.status === "Delivered" &&
             o.updated_at?.startsWith(today)
      ).length,
      inProgress: orders.filter(
        o => o.status === "Out for Delivery"
      ).length,
    });
  };

  return (
    <div className="delivery-home">
      <h2>Delivery Dashboard</h2>

      <div className="delivery-cards">
        <div
          className="delivery-card metric"
          onClick={() => onNavigate("delivery")}
        >
          <h3>Assigned Orders</h3>
          <p>{stats.assigned}</p>
        </div>

        <div
          className="delivery-card metric"
          onClick={() => onNavigate("delivery")}
        >
          <h3>Pending Deliveries</h3>
          <p>{stats.pending}</p>
        </div>

        <div className="delivery-card metric">
          <h3>Delivered Today</h3>
          <p>{stats.deliveredToday}</p>
        </div>

        <div
          className="delivery-card metric"
          onClick={() => onNavigate("delivery")}
        >
          <h3>In Progress</h3>
          <p>{stats.inProgress}</p>
        </div>
      </div>
    </div>
  );
}
