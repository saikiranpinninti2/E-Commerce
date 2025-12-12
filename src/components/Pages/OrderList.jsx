import React, { useEffect, useState } from "react";
import api from "../../api";
import Tracking from "./Tracking";
import "./OrderSummary.css";

export default function OrdersList({ onNavigate }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const [orders, setOrders] = useState([]);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    const res = await api.get(`/api/orders/${user.id}`);
    if (res.data.success) setOrders(res.data.orders);
  };

  return (
    <div className="orders-page" style={{padding:120}}>
      <h2>My Orders</h2>
       {orders.length === 0 && (
        <div className="no-orders">
          <h3>No orders to deliver </h3>
          <p>Please check back later.</p>
        </div>
      )}
      {orders.map(o => (
        <div key={o.id}  onClick={() => onNavigate("orderSummary", { orderId: o.id })} className="order-row">
          <div className="order-left">
            <p><b>Order #{o.id}</b> • {new Date(o.created_at).toLocaleString()}</p>
            <div className="order-items-preview">
              {o.items.map(it=>(
                <img key={it.id} src={it.image} alt="" />
              ))}
            </div>
          </div>

          <div className="order-right">
            <Tracking status={o.status} />
          </div>
        </div>
      ))}
    </div>
  );
}
