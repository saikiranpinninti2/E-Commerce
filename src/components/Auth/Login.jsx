import React, { useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Auth.css";
export default function Login({ onLogin,onNavigate }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Login.jsx (only show modified part: handleLogin)
const handleLogin = async () => {
  try {
    const res = await api.post("/api/login", { username, password });
    if (res.data.success) {
      toast.success("Login Successful");
      // Save full user object for role-based actions
      const user = res.data.user;
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("username", user.username);
      localStorage.setItem("role", user.role);
      onLogin();
    } else {
      alert(res.data.message);
      setUsername("");
      setPassword("");
    }
  } catch {
    toast.error("Invalid username or password");
    setUsername("");
    setPassword("");
  }
};

  return (
    <div className="boxAuth">
      <h2>Login</h2>
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div
        className="forgot-password"
        onClick={() => window.location.href = "/forgot-password"}
      >
        Forgot Password?
      </div>

      <button onClick={handleLogin}>Login</button>
      
     <div className="auth-switch">
        Don't have an account?{" "}
        <span className="auth-link" onClick={() => onNavigate("signup")}>
          Register
        </span>
      </div>
    </div>
  );
}
