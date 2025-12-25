import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api";
import { toast } from "react-toastify";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");

  const handleReset = async () => {
    try {
      const res = await api.post(`/api/reset-password/${token}`, {password});
      toast.success(res.data.message);
      navigate("/login");
    } catch {
      toast.error("Invalid or expired link");
    }
  };

  return (
    <div className="boxAuth">
      <h2>Reset Password</h2>

      <input
        type="password"
        placeholder="New Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleReset}>Update Password</button>
    </div>
  );
}
