// src/Products/AddProduct.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./AddProducts.css";

export default function AddProduct() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const [categories, setCategories] = useState([]);

  // real image files
  const [files, setFiles] = useState([]);

  // preview thumbnails only
  const [previews, setPreviews] = useState([]);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ------------------------------
  // Load categories
  // ------------------------------
  useEffect(() => {
    (async () => {
      try {
        const res = await API.get("/adminpannel/categories/");
        setCategories(res.data);
      } catch (err) {
        console.error(err);
        showToast("Failed to load categories", "error");
      }
    })();
  }, []);

  // ------------------------------
  // File select
  // ------------------------------
  const onFilesSelected = (selectedFiles) => {
    const newFiles = [];
    const newPreviews = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const f = selectedFiles[i];
      newFiles.push(f);
      newPreviews.push({
        id: `${Date.now()}-${Math.random()}`,
        url: URL.createObjectURL(f),
        file: f,
      });
    }

    setFiles((prev) => [...prev, ...newFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const onDrop = (e) => {
    e.preventDefault();
    onFilesSelected(e.dataTransfer.files);
  };

  // ------------------------------
  // Validation
  // ------------------------------
  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Name required";
    if (!price || Number(price) <= 0) e.price = "Price must be > 0";
    if (!category) e.category = "Choose a category";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ------------------------------
  // Submit - SINGLE request with FormData
  // ------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("price", price);
      formData.append("stock", stock);
      formData.append("category", category);
      formData.append("description", description);
      formData.append("is_active", true);

      // ADD ALL IMAGES HERE
      files.forEach((f) => formData.append("images", f));

      await API.post("/adminpannel/products/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showToast("Product created successfully ✔", "success");

      const cat = categories.find((c) => c.id === Number(category));
      navigate(`/adminpannel/products/${cat?.slug}`);

    } catch (err) {
      console.error(err.response?.data || err);
      showToast("Error creating product", "error");
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------
  // Toast
  // ------------------------------
  const showToast = (msg, type) => {
    const el = document.createElement("div");
    el.className = `simple-toast toast-${type}`;
    el.innerText = msg;
    document.body.appendChild(el);

    setTimeout(() => el.classList.add("visible"), 10);
    setTimeout(() => {
      el.classList.remove("visible");
      setTimeout(() => el.remove(), 300);
    }, 2500);
  };

  // ------------------------------
  // UI
  // ------------------------------
  return (
    <div className="add-product-page">
      <h2 className="add-title">Add New Product</h2>

      <form className="add-form" onSubmit={handleSubmit}>
        <input
          className="add-input"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {errors.name && <div className="field-error">{errors.name}</div>}

        <input
          className="add-input"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        {errors.price && <div className="field-error">{errors.price}</div>}

        <input
          className="add-input"
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />

        <select
          className="add-input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Select Category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.category && (
          <div className="field-error">{errors.category}</div>
        )}

        <textarea
          className="add-input textarea"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Image uploader */}
        <div className="uploader" onDrop={onDrop} onDragOver={(e) => e.preventDefault()}>
          <p>Drag & Drop Images</p>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => onFilesSelected(e.target.files)}
          />

          <div className="preview-grid">
            {previews.map((p) => (
              <img key={p.id} src={p.url} className="preview-img" alt="preview" />
            ))}
          </div>
        </div>

        <button className="add-btn" disabled={loading}>
          {loading ? "Saving…" : "Add Product"}
        </button>
      </form>
    </div>
  );
}
