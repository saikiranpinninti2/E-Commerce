// AdminManageUsers.jsx
import React, { useEffect, useState } from "react";
import api from "../api";
import "./AdminManageUsers.css";
import { toast } from "react-toastify";

export default function AdminManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // adminId from localStorage user
  const storedUser = localStorage.getItem("user");
  const admin = storedUser ? JSON.parse(storedUser) : null;
  const adminId = admin ? admin.id : null;

  const fetchUsers = async () => {
    if (!adminId) {
      toast.error("Admin not logged in");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get(`/api/users?adminId=${adminId}`);
      if (res.data && res.data.success) {
        setUsers(res.data.users || []);
      } else {
        toast.error(res.data?.message || "Failed to fetch users");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  const handleRoleChange = async (userId, role) => {
    if (!adminId) {
      toast.error("Admin not logged in");
      return;
    }
    try {
      const res = await api.put("/api/update-role", { adminId, userId, newRole: role });
      if (res.data && res.data.success) {
        toast.success("Role updated");
        // Reflect in UI
        setUsers((prev) => prev.map(u => (u.id === userId ? { ...u, role } : u)));
      } else {
        toast.error(res.data?.message || "Could not update role");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating role");
    }
  };

  if (loading) return <div style={{padding: 20}}>Loading users...</div>;

  return (
    <div className="manageuser">
      <h2>Admin - Manage Users</h2>
      {!users.length ? (
        <div>No users found.</div>
      ) : (
        <div className="table">
        <table>
          <thead>
            <tr >
              <th >ID</th>
              <th >Name</th>
              <th>Username</th>
              <th>Email</th>
              <th >Phone</th>
              <th >Role</th>
              <th >Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} >
                <td >{u.id}</td>
                <td >{u.firstname} {u.lastname}</td>
                <td >{u.username}</td>
                <td >{u.email}</td>
                <td >{u.phoneNo}</td>
                <td >{u.role}</td>
                <td >
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                  >
                    <div className="option">
                    <option value="admin">Admin</option>
                    <option value="user">User</option>
                    <option value="delivery">Delivery Agent</option>
                    </div>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
