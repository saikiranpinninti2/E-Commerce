import React from "react";
import "./OrderSummary.css";

export default function Tracking({ status }) {
  const steps = ["Ordered", "Shipped", "Out for Delivery", "Delivered"];
  const activeIndex = Math.max(0, steps.indexOf(status));

  return (
    <div className="tracking">
      {steps.map((s, i) => (
        <div key={s} className={`track-step ${i <= activeIndex ? "active" : ""}`}>
          <div className="circle">{i+1}</div>
          <div className="label">{s}</div>
          {i < steps.length - 1 && <div className="bar" />}
        </div>
      ))}
    </div>
  );
}
