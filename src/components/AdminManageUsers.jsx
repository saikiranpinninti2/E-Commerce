// AdminManageUsers.jsx
import React, { useEffect, useState } from "react";
import api from "../api";
import "./AdminManageUsers.css";
import { toast } from "react-toastify";

export default function AdminManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  

  // ADD MEMBER STATES
  const [showAddModal, setShowAddModal] = useState(false);
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setPhoneNO] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role,setRole]=useState("user")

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
      const res = await api.put("/api/update-role", {
        adminId,
        userId,
        newRole: role
      });

      if (res.data && res.data.success) {
        toast.success("Role updated");
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role } : u))
        );
      } else {
        toast.error(res.data?.message || "Could not update role");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating role");
    }
  };
   //Full Phone number format
  const fullPhoneNo = "+91 " +phoneNo;

  const handleAddMember = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/api/add-user", {
        adminId,
        firstname,
        lastname,
        username,
        email,
        phoneNo:fullPhoneNo ,
        password,
        role,
        
      });

      if (res.data.success) {
        toast.success("User added successfully");
        setShowAddModal(false);
        setFirstname("");
        setLastname("");
        setUsername("");
        setEmail("");
        setPhoneNO("");
        setPassword("");
        setRole(" ");
        fetchUsers();

      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Error adding user");
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading users...</div>;

  return (
    <div className="manageuser">
      <button className="adduserbtn" onClick={() => setShowAddModal(true)}>
        <b>+Add Member</b>
      </button>
      <h2>Admin - Manage Users</h2>

      {!users.length ? (
        <div>No users found.</div>
      ) : (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Sl.No</th>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u,i) => (
                <tr key={u.id}>
                  <td>{i+1}</td>
                  <td>{u.firstname} {u.lastname}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.phoneNo}</td>
                  <td>{u.role}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) =>
                        handleRoleChange(u.id, e.target.value)
                      }
                    >
                      <option value="admin">Admin</option>
                      <option value="user">User</option>
                      <option value="delivery">Delivery Agent</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD MEMBER MODAL */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Add Member</h3>

            <form onSubmit={handleAddMember}>
              <input placeholder="First Name" required
                value={firstname}
                 onChange={(e) => setFirstname(e.target.value)}
              />

              <input placeholder="Last Name" required
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
              />

              <input placeholder="Username" required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <input type="email" placeholder="Email" required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

             <input
              placeholder="Phone " required
              maxLength="10"
              value={phoneNo}
              onChange={(e) => setPhoneNO(e.target.value.replace(/\D/g, "")) }
            />

              <input type="password" placeholder="Password" required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

           <lable> <b>Select the Role :</b> 
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="admin">Admin</option>
                <option value="user">User</option>
                <option value="delivery">Delivery</option>
              </select>
            </lable>

              <div className="modal-actions">
                <button type="submit">Add</button>
                <button type="button" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
