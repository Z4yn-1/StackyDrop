// src/Pages/ProductList.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";
import "./ProductList.css";
import SkeletonCard from "../Components/SkeletonCard";
import QuickViewModal from "./QuickViewModel";

export default function ProductList() {
  const { categorySlug } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sort, setSort] = useState("");

  const [wishlist, setWishlist] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);

  const [quickSlug, setQuickSlug] = useState(null);

  const PAGE_SIZE = 12;
  const [currentPage, setCurrentPage] = useState(1);

  const isAdmin = localStorage.getItem("is_admin") === "true";

  const BACKEND_BASE =
    (process.env.REACT_APP_API_BASE &&
      process.env.REACT_APP_API_BASE.replace(/\/$/, "")) ||
    "http://127.0.0.1:1000";

  const PLACEHOLDER_LOCAL = "/placeholder.png";

  // ---------- IMAGE URL FIX ----------
  const resolveImage = (imgPath) => {
    if (!imgPath) return PLACEHOLDER_LOCAL;
    if (imgPath.startsWith("http")) return imgPath;

    let path = imgPath;
    if (!path.startsWith("/")) path = "/" + path;
    if (!path.startsWith("/media/")) path = "/media" + path;

    return BACKEND_BASE + path;
  };

  // ---------- WISHLIST ----------
  const fetchWishlist = async () => {
    const token = localStorage.getItem("access");
    if (!token) return;

    try {
      const res = await API.get("/adminpannel/wishlist/");
      setWishlist(res.data);
      setWishlistIds(res.data.map((w) => w.product));
    } catch {
      setWishlist([]);
      setWishlistIds([]);
    }
  };

  const toggleWishlist = async (productId) => {
    const token = localStorage.getItem("access");
    if (!token) {
      alert("Please sign in to use wishlist.");
      return;
    }

    const existing = wishlist.find((w) => w.product === productId);

    try {
      if (existing)
        await API.delete(`/adminpannel/wishlist/${existing.id}/`);
      else
        await API.post("/adminpannel/wishlist/", { product: productId });

      fetchWishlist();
    } catch {
      alert("Could not update wishlist.");
    }
  };

  // ---------- ADD TO CART (placeholder) ----------
  const handleAddToCart = (product) => {
    console.log("Add to cart:", product);
    alert("Cart will be added later 🛒");
  };

  // ---------- PRODUCTS ----------
  const fetchProducts = async (nextCursor = null) => {
    try {
      setLoading(true);

      let url = `/adminpannel/products/?active=true`;

      if (categorySlug) url += `&category=${categorySlug}`;
      if (search) url += `&search=${search}`;
      if (minPrice) url += `&min=${minPrice}`;
      if (maxPrice) url += `&max=${maxPrice}`;
      if (sort) url += `&sort=${sort}`;
      if (nextCursor) url += `&cursor=${nextCursor}`;

      const res = await API.get(url);

      const results = res.data.results ?? res.data;

      setProducts((prev) =>
        nextCursor ? [...prev, ...results] : [...results]
      );

      setCursor(res.data.next || null);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        localStorage.removeItem("is_admin");
      }
    } finally {
      setLoading(false);
    }
  };

  // ---------- EFFECT ----------
  useEffect(() => {
    setProducts([]);
    setCursor(null);
    setCurrentPage(1);

    fetchProducts();
    fetchWishlist();
  }, [categorySlug, search, minPrice, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));

  const pageProducts = products.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const goNext = async () => {
    const nextIndex = currentPage * PAGE_SIZE;

    if (nextIndex >= products.length && cursor) {
      await fetchProducts(cursor);
      setCurrentPage((p) => p + 1);
    } else if (nextIndex < products.length) {
      setCurrentPage((p) => p + 1);
    }
  };

  return (
    <div className="product-page">

      {/* ADMIN ADD BUTTON */}
      {isAdmin && (
        <div className="admin-btn-wrapper">
          <button
            className="add-product-btn"
            onClick={() => navigate("/adminpannel/add-product")}
          >
            + Add Product
          </button>
        </div>
      )}

      {/* FILTER BAR */}
      <div className="compact-filter-bar">
        <div className="filter-bar">
          <input
            className="filter-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="slider-box">
            <label>Min: ₹{minPrice}</label>
            <input
              type="range"
              min="0"
              max="2000"
              value={minPrice}
              onChange={(e) => setMinPrice(+e.target.value)}
            />
          </div>

          <div className="slider-box">
            <label>Max: ₹{maxPrice}</label>
            <input
              type="range"
              min="0"
              max="2000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(+e.target.value)}
            />
          </div>

          <select
            className="filter-input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Sort</option>
            <option value="price_asc">Price low → high</option>
            <option value="price_desc">Price high → low</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </div>

      {/* PRODUCTS GRID */}
      <div className="product-grid">
        {loading &&
          Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}

        {!loading &&
          pageProducts.map((p) => (
            <article
              key={p.id}
              className="product-card"
              onClick={() => navigate(`/product/${p.slug}`)}
            >
              <div className="card-media">
                <img
                  src={resolveImage(p.images?.[0]?.image)}
                  className="product-image"
                  onError={(e) => {
                    if (!e.target.dataset.fixed) {
                      e.target.dataset.fixed = "1";
                      e.target.src = PLACEHOLDER_LOCAL;
                    }
                  }}
                  alt={p.name}
                />

                <div className="floating-price">₹{p.price}</div>

                {/* wishlist heart */}
                <button
                  className={`wish-btn ${
                    wishlistIds.includes(p.id) ? "wish-active" : ""
                  }`}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    toggleWishlist(p.id);
                  }}
                >
                  {wishlistIds.includes(p.id) ? "♥" : "♡"}
                </button>

                {/* QUICK VIEW */}
                <button
                  className="quick-view-btn"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setQuickSlug(p.slug);
                  }}
                >
                  Quick View
                </button>
              </div>

              <h3>{p.name}</h3>
              <p>₹{p.price}</p>
              <p style={{ color: "gray", fontSize: "14px" }}>
                {p.description}
              </p>
            </article>
          ))}
      </div>

      {/* PAGINATION */}
      <div className="pagination-box">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
        >
          Prev
        </button>

        <span>Page {currentPage}</span>

        <button
          onClick={goNext}
          disabled={!cursor && currentPage >= totalPages}
        >
          Next
        </button>
      </div>

      {/* QUICK VIEW MODAL */}
      {quickSlug && (
        <QuickViewModal
          slug={quickSlug}
          onClose={() => setQuickSlug(null)}
          wishlistIds={wishlistIds}
          onWishlistToggle={toggleWishlist}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
}
