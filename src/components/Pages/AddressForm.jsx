import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Address.css";

export default function AddressForm({ onNavigate, pageProps }) {
  const user = JSON.parse(localStorage.getItem("user"));

  // If pageProps has an address → Edit Mode
  const editAddress = pageProps?.address || null;

  const [form, setForm] = useState({
    name: "",
   phone: "",
    address_line: "",
    pincode: ""
  });

  // Auto-fill form if editing
  useEffect(() => {
    if (editAddress) {
      setForm({
        name: editAddress.name,
        phone: editAddress.phone,
        address_line: editAddress.address_line,
        pincode: editAddress.pincode,
      });
    }
  }, [editAddress]);

  const update = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const save = async () => {
  
    //Frontend validation
  if (!form.name.trim()) {
    toast.warning("Please enter your full name");
    return;
  }

  if (!form.phone.trim()) {
    toast.warning("Please enter your phone number");
    return;
  }

  if (form.phone.length !== 10) {
    toast.warning("Phone number must be 10 digits");
    return;
  }

  if (!form.address_line.trim()) {
    toast.warning("Please enter your address");
    return;
  }

  if (!form.pincode.trim()) {
    toast.warning("Please enter your pincode");
    return;
  }

  if (form.pincode.length !== 6) {
    toast.warning("Pincode must be 6 digits");
    return;
  }
    try {
      if (editAddress) {
        //  UPDATE ADDRESS
        const res = await api.put(`/api/address/update/${editAddress.id}`, form);

        if (res.data.success) {
          toast.success("Address Update Successfully!")
          onNavigate("address"); // Go back to list
        }
      } else {
        //  ADD NEW ADDRESS
        const res = await api.post("/api/address/add", {
          user_id: user.id,
          ...form,
        });

        if (res.data.success) {
          toast.success("Address Added Successfully!")
          onNavigate("address"); // Go back to list
        }
      }
    } catch (err) {
      toast.error("Failed to save address");
      console.error(err);
    }
  };

  return (
    <div className="address-form-page">
      <h2>{editAddress ? "Edit Address" : "Add New Address"}</h2>

      <input
        name="name"
        placeholder="Full Name"
        value={form.name}
        onChange={update}
      />

      <input
        name="phone"
        placeholder="Phone Number"
        maxLength="10"
        value={form.phone}
        onChange={update}
      />

      <textarea
        name="address_line"
        placeholder="Complete Address"
        value={form.address_line}
        onChange={update}
      ></textarea>

      <input
        name="pincode"
        maxLength="6"
        placeholder="Pincode"
        value={form.pincode}
        onChange={update}
      />
    <div className="editaddress-btn">
      <button className="save-address-btn" onClick={save}>
        {editAddress ? "Update Address" : "Save Address"}
      </button>
      <button
    className="cancel-address-btn"
    onClick={() => onNavigate("address")}
  >
    Cancel
  </button>
      </div>
    </div>
  );
}
