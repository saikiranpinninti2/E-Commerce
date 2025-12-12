import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Profile.css";

export default function Profile({ onNavigate }) {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    username: "",
    email: "",
    phone: "",
  });

  // Load full profile from DB
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return;

    const localUser = JSON.parse(stored);

    api
      .get(`/api/user/${localUser.id}`)
      .then((res) => {
        if (res.data.success) {
          const u = res.data.user;
          setUser(u);

          setForm({
            firstname: u.firstname,
            lastname: u.lastname,
            username: u.username,
            email: u.email,
            phone: u.phone || "",
          });
        }
      })
      .catch((err) => console.error("Profile fetch error:", err));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Save updated profile
  const saveProfile = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (!storedUser) return;

      const res = await api.put(
        `/api/user/update/${storedUser.id}`,
        form
      );

      if (res.data.success) {
        // Update local storage so navbar shows new username
        localStorage.setItem(
          "user",
          JSON.stringify({ ...storedUser, ...form })
        );

        toast.success("Profile updated successfully!");

        // Update UI
        setUser({ ...user, ...form });

        setEditMode(false);
      } else {
        alert("Failed to update profile");
      }
    } catch (err) {
      console.error("Update profile error:", err);
      alert("Server error while updating profile");
    }
  };

  if (!user) {
    return (
      <div className="profile-page">
        <h2>Loading Profile...</h2>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <h2>My Profile</h2>

      <div className="profile-card">
        <div className="profile-icon">👤</div>

        {/* VIEW MODE */}
        {!editMode && (
          <>
            <p><b>Name:</b> {user.firstname} {user.lastname}</p>
            <p><b>Username:</b> {user.username}</p>
            <p><b>Email:</b> {user.email}</p>
            <p><b>Phone:</b> {user.phone || "Not added"}</p>
            
            <button className="edit-btn" onClick={() => setEditMode(true)}>
              Edit Profile
            </button>
          </>
        )}

        {/* EDIT MODE */}
        {editMode && (
          <>
            <div className="edit-field">
              <label>First Name</label>
              <input
                name="firstname"
                value={form.firstname}
                onChange={handleChange}
              />
            </div>

            <div className="edit-field">
              <label>Last Name</label>
              <input
                name="lastname"
                value={form.lastname}
                onChange={handleChange}
              />
            </div>

            <div className="edit-field">
              <label>Username</label>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
              />
            </div>

            <div className="edit-field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="edit-field">
              <label>Phone</label>
              <input
                name="phone"
                maxLength="14"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <button className="save-btn" onClick={saveProfile}>
              Save Changes
            </button>

            <button className="cancel-btn" onClick={() => setEditMode(false)}>
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}
