import React, { useEffect, useState } from "react";
import API from "../api";
import "./Category.css";
import { useNavigate } from "react-router-dom";

export default function Category() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirmSlug, setConfirmSlug] = useState(null);

  const navigate = useNavigate();

  const isAdmin = localStorage.getItem("is_admin") === "true";

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await API.get("/adminpannel/categories/");
      setCategories(res.data);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        const res = await API.get("/adminpannel/categories/", {
          headers: { Authorization: "" },
        });
        setCategories(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const deleteCategory = async (slug) => {
    try {
      await API.delete(`/adminpannel/categories/${slug}/`);
      setCategories((prev) => prev.filter((c) => c.slug !== slug));
      setConfirmSlug(null);
    } catch (err) {
      console.error(err);
      alert("Failed to delete category.");
    }
  };

  return (
    <div className="category-page">
      <h1 className="category-title">Explore Categories</h1>

      {!isAdmin && (
        <input
          type="text"
          className="category-search"
          placeholder="🔍 Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}

      <div className="category-grid">
        {isAdmin && (
          <div
            className="category-card add-card"
            onClick={() => navigate("/adminpannel/add-category")}
          >
            <div className="add-icon">+</div>
            <h2>Add Category</h2>
          </div>
        )}

        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div className="category-card skeleton" key={i}>
              <div className="skeleton-img"></div>
              <div className="skeleton-line"></div>
              <div className="skeleton-line short"></div>
            </div>
          ))}

        {!loading &&
          filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="category-card"
              onClick={() => navigate(`/adminpannel/products/${cat.slug}`)} // ✅ FIXED LINE
            >
              <div className="category-img-box">
                <img
                  src={
                    cat.image?.startsWith("http")
                      ? cat.image
                      : `http://127.0.0.1:1000${cat.image}`
                  }
                  alt={cat.name}
                />
              </div>

              <div className="card-head">
                <h2>{cat.name}</h2>

                {isAdmin && (
                  <button
                    className="icon-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmSlug(cat.slug);
                    }}
                  >
                    🗑
                  </button>
                )}
              </div>

              <p
                className={`category-description ${
                  cat.showFull ? "expanded" : ""
                }`}
              >
                {cat.showFull
                  ? cat.description
                  : cat.description?.substring(0, 120) +
                    (cat.description?.length > 120 ? "..." : "")}
              </p>

              <div className="desc-footer">
                {cat.description?.length > 120 && (
                  <button
                    className="more-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCategories((prev) =>
                        prev.map((c) =>
                          c.slug === cat.slug
                            ? { ...c, showFull: !c.showFull }
                            : c
                        )
                      );
                    }}
                  >
                    {cat.showFull ? "Show less" : "Show more"}
                  </button>
                )}

                <span className="category-date">
                  Created: {new Date(cat.created_at).toLocaleDateString()}
                </span>
              </div>

              {confirmSlug === cat.slug && (
                <div
                  className="confirm-panel"
                  onClick={(e) => e.stopPropagation()}
                >
                  <p>Delete "{cat.name}"?</p>

                  <div className="confirm-actions">
                    <button
                      className="confirm-yes"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCategory(cat.slug);
                      }}
                    >
                      Delete
                    </button>

                    <button
                      className="confirm-no"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmSlug(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

        {!loading && filteredCategories.length === 0 && (
          <p className="empty-msg">
            {isAdmin
              ? "No categories yet. Add one 😊"
              : "No categories found."}
          </p>
        )}
      </div>
    </div>
  );
}
