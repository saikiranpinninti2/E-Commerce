import React, { useState } from "react";
import { toast } from "react-toastify";
import api from "../../api";
import "./Auth.css";

export default function Signup({ onNavigate }) {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [phone_no, setPhoneNO] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({}); // store empty field errors
  const fullPhone = "+91 " +phone_no;

  const handleSignup = async () => {
    const newErrors = {};

    if (!firstname) newErrors.firstname = true;
    if (!lastname) newErrors.lastname = true;
    if (!email) newErrors.email = true;
    if (!phone_no) newErrors.phone_no = true;
    if (!username) newErrors.username = true;
    if (!password) newErrors.password = true;

    // If any field empty → stop signup
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warning("Please fill all the required fields");
      return;
    }

    // If all fields filled → continue signup
    try {
      const res = await api.post("/api/signup", {
        firstname,
        lastname,
        email,
        phone_no : fullPhone,
        username,
        password
      });

      if (res.status === 200) {
        toast.success("Signup Successful!");
        onNavigate("login");
      } 
    } catch {
      toast.error("Signup failed or user exists");
    }
  };

  return (
    <div className="boxAuth">
      <h2>Create your account</h2>

      <input
        type="text"
        placeholder="Enter First Name"
        value={firstname}
        onChange={(e) => {
          setFirstname(e.target.value);
          setErrors({ ...errors, firstname: false });
        }}
        style={{
          border: errors.firstname ? "2px solid red" : "1px solid #ccc"
        }}
      />

      <input
        type="text"
        placeholder="Enter Last Name"
        value={lastname}
        onChange={(e) => {
          setLastname(e.target.value);
          setErrors({ ...errors, lastname: false });
        }}
        style={{
          border: errors.lastname ? "2px solid red" : "1px solid #ccc"
        }}
      />

      <input
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setErrors({ ...errors, email: false });
        }}
        style={{
          border: errors.email ? "2px solid red" : "1px solid #ccc"
        }}
      />

      <input
        type="tel"
        placeholder="Enter phone number"
        value={phone_no}
         maxLength="10"
        onChange={(e) => {
          setPhoneNO(e.target.value.replace(/\D/g, ""));
          setErrors({ ...errors, phone_no: false });
        }}
        style={{
          border: errors.phone_no ? "2px solid red" : "1px solid #ccc"
        }}
      />

      <input
        type="text"
        placeholder="Enter Username"
        value={username}
        onChange={(e) => {
          setUsername(e.target.value);
          setErrors({ ...errors, username: false });
        }}
        style={{
          border: errors.username ? "2px solid red" : "1px solid #ccc"
        }}
      />

      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrors({ ...errors, password: false });
        }}
        style={{
          border: errors.password ? "2px solid red" : "1px solid #ccccccff"
        }}
      />

      <button onClick={handleSignup}>Create account</button>

      <div className="auth-switch">
        Already have an account?{" "}
        <span className="auth-link" onClick={() => onNavigate("login")}>
          Signin
        </span>
      </div>
    </div>
  );
}
