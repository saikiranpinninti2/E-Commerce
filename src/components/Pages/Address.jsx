import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Address.css";

export default function Address({ onNavigate }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const [addresses, setAddresses] = useState([]);

  const load = async () => {
    const res = await api.get(`/api/addresses/${user.id}`);
    setAddresses(res.data.addresses);
  };

  useEffect(() => {
    load();
  }, []);

  const deleteAddress = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    try {
      const res = await api.delete(`/api/address/delete/${id}`);

      if (res.data.success) {
        load(); // Reload address list
      }
    } catch (err) {
      toast.error("Failed to delete address.");
    }
  };

  return (
    <div className="address-page">
      <h2>My Addresses</h2>

      <button
        className="add-address-btn"
       onClick={() => onNavigate("addressForm")}

      >
        + Add New Address
      </button>

      <div className="address-list">
        {addresses.map((a) => (
          <div key={a.id} className="address-card">
            <p><b>{a.name}</b></p>
            <p>+91 {a.phone}</p>
            <p>{a.address_line}</p>
            <p>{a.pincode}</p>

            <div className="address-buttons">
              <button
                className="edit-bt"
                onClick={() => onNavigate("addressForm", { address: a })}

              >
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteAddress(a.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
