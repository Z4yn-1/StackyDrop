import React, { useState, useEffect } from "react";
import axios from "axios";
import "./UserUpdate.css";
import Toast from "../../Toast";
import { useNavigate } from "react-router-dom";

export default function UserUpdate() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    place: "",
    password: "",
  });

  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("access");

  // Show toast helper
  const showToast = (text, type = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Load user data
  useEffect(() => {
    if (!token) {
      showToast("⚠️ Please log in first.", "warning");
      setTimeout(() => (window.location.href = "/register"), 1500);
      return;
    }

    axios
      .get("http://127.0.0.1:1000/update/", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setFormData({
          username: res.data.username || "",
          email: res.data.email || "",
          phone: res.data.phone || "",
          place: res.data.place || "",
          password: "",
        });
      })
      .catch(() => {
        showToast("❌ Failed to load profile. Try again later.", "error");
      });
  }, [token]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Update profile
  const handleUpdate = (e) => {
  e.preventDefault();

  axios
    .put("http://127.0.0.1:1000/update/", formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(() => {

      // ⭐ Save updated user manually (backend does NOT send full user)
      localStorage.setItem("user", JSON.stringify({
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        place: formData.place,
      }));

      // Notify navbar to refresh
      window.dispatchEvent(new Event("storage-change"));

      showToast("✅ Profile updated!", "success");

      setTimeout(() => navigate("/"), 1500);
    })
    .catch(() => {
      showToast("❌ Update failed. Try again.", "error");
    });
};


  return (
    <div className="update-container">
      {toast && <Toast text={toast.text} type={toast.type} />}

      <div className="update-card">
        <div className="update-header">
          <div className="update-logo">SD</div>
          <h1 className="update-title">StackyDrop</h1>
        </div>

        <p className="update-subtitle">Update your profile details</p>

        <form className="update-form" onSubmit={handleUpdate}>
          <input type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Username" required />

          <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />

          <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone Number" />

          <input type="text" name="place" value={formData.place} onChange={handleChange} placeholder="Place" />

          <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="New Password" />

          <button type="submit" className="update-btn">
            Update Profile
          </button>
        </form>
      </div>
    </div>
  );
}
