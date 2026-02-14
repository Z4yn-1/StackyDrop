import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";
import "./EditProduct.css";
import Toast from "../Toast";   // ⭐ import toast

export default function EditProduct() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
    is_active: true,
    category: "",
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const BACKEND = "http://127.0.0.1:1000";

  const resolveImage = (path) =>
    path.startsWith("http") ? path : BACKEND + path;

  // ⭐ toast state
  const [toast, setToast] = useState(null);

  // ⭐ auto hide toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  /* -------- LOAD PRODUCT DATA -------- */
  useEffect(() => {
    (async () => {
      try {
        const res = await API.get(`/adminpannel/products/${slug}/`);
        const p = res.data;

        setForm({
          name: p.name,
          price: p.price,
          description: p.description || "",
          stock: p.stock,
          is_active: p.is_active,
          category: p.category,
        });

        setExistingImages(p.images || []);
      } catch (err) {
        setToast({ text: "Failed to load product ❌", type: "error" });
      } finally {
        setLoading(false);
      }
    })();

    API.get("/adminpannel/categories/").then((res) =>
      setCategories(res.data)
    );
  }, [slug]);

  /* -------- FORM CHANGE HANDLERS -------- */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleImageUpload = (e) => {
    setNewImages([...newImages, ...e.target.files]);
  };

  const handleRemoveNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
  };

  /* -------- SUBMIT UPDATE -------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const fd = new FormData();

      Object.entries(form).forEach(([key, value]) =>
        fd.append(key, value)
      );

      newImages.forEach((file) => fd.append("new_images", file));

      await API.patch(`/adminpannel/products/${slug}/`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // ⭐ toast instead of alert
      setToast({ text: "Product Updated ✔", type: "success" });

      // ⭐ redirect after short delay
      setTimeout(() => {
        navigate(`/product/${slug}`);
        window.location.reload();
      }, 800);

    } catch (err) {
      console.error(err);
      setToast({ text: "Failed to update ❌", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="edit-loading">Loading...</div>;

  return (
    <div className="edit-page">

      {/* 🔙 BACK BUTTON */}
      <div className="edit-back" onClick={() => navigate(-1)}>
        ← Back
      </div>

      <div className="edit-card">
        <h2>Edit Product</h2>

        <form onSubmit={handleSubmit}>
          <label>Product Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Price</label>
          <input
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />

          <label>Stock</label>
          <input
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
          />

          <label>Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option>Select</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <label>
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
            />{" "}
            Active Product
          </label>

          <div className="image-area">
            <h3>Existing Images</h3>

            <div className="img-grid">
              {existingImages.map((img) => (
                <img key={img.id} src={resolveImage(img.image)} alt="" />
              ))}
            </div>

            <h3>Add New Images</h3>

            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
            />

            <div className="img-grid">
              {newImages.map((f, i) => (
                <div key={i} className="preview-box">
                  <span onClick={() => handleRemoveNewImage(i)}>✕</span>
                  <img src={URL.createObjectURL(f)} alt="" />
                </div>
              ))}
            </div>
          </div>

          <button className="update-btn" disabled={saving}>
            {saving ? "Updating..." : "Update Product"}
          </button>
        </form>
      </div>

      {/* ⭐ TOAST DISPLAY */}
      {toast && <Toast text={toast.text} type={toast.type} />}

    </div>
  );
}
