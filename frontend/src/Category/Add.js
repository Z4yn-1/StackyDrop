import React, { useState } from "react";
import API from "../api";
import "./Add.css";

export default function AddCategory() {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [image, setImage] = useState(null);
  const [toast, setToast] = useState(null);

  // Show toast message
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast("Category name required", "error");
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("description", desc.trim());
    if (image) formData.append("image", image);

    try {
      await API.post("/adminpannel/categories/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showToast("Category created successfully!");
      setTimeout(() => (window.location.href = "/category"), 1200);
    } catch (err) {
      console.error("Create category error:", err);
      showToast("Failed to create category", "error");
    }
  };

  return (
    <div className="add-page">
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}

      <div className="add-card">
        <h1 className="add-title">Add New Category</h1>

        <form onSubmit={handleSubmit} className="add-form">
          {/* Category Name */}
          <input
            type="text"
            placeholder="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {/* Description */}
          <textarea
            placeholder="Category Description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />

          {/* Upload Image */}
          <label className="file-box">
            <span>📁 Upload Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
            />
          </label>

          {/* Image Preview */}
          {image && (
            <img
              className="preview-img"
              src={URL.createObjectURL(image)}
              alt="preview"
            />
          )}

          {/* Submit Button */}
          <button type="submit" className="create-btn">
            Create
          </button>
        </form>
      </div>
    </div>
  );
}
