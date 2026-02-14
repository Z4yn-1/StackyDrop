import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";
import Toast from "../Toast";
import { useCart } from "../CartContext";
import "./SingleProduct.css";

export default function SingleProduct() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { cart, setCart } = useCart();   // ← cart context

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = localStorage.getItem("is_admin") === "true";

  const BACKEND = "http://127.0.0.1:1000";

  const resolveImage = (p) =>
    p?.startsWith("http") ? p : BACKEND + p;

  const [slide, setSlide] = useState(0);
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  /* ---------- slider ---------- */
  const nextSlide = () =>
    setSlide((i) => (i + 1) % (product?.images?.length || 1));

  const prevSlide = () =>
    setSlide((i) =>
      i === 0 ? (product?.images?.length || 1) - 1 : i - 1
    );

  /* ---------- fetch product ---------- */
  useEffect(() => {
    (async () => {
      try {
        const res = await API.get(`/adminpannel/products/${slug}/`);
        setProduct(res.data);
      } catch {
        showToast("Failed to load product", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  /* ---------- toast helper ---------- */
  const showToast = (text, type = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 2200);
  };

  /* ---------- ADD TO CART ---------- */
  const handleAddToCart = () => {
    if (!product) return;

    // check if already in cart
    const existing = cart.find((i) => i.id === product.id);

    if (existing) {
      // prevent exceeding stock
      if (existing.qty >= product.stock) {
        showToast("Stock limit reached", "warning");
        return;
      }

      // increase quantity
      setCart(
        cart.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        )
      );

      showToast("Increased quantity ✔");
    } else {
      // add new item
      setCart([
        ...cart,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.images?.[0]?.image || "",
          qty: 1,
          maxStock: product.stock,
        },
      ]);

      showToast("Added to cart 🛒");
    }
  };

  /* ---------- COMPUTE AVAILABLE STOCK DISPLAY ---------- */
  const cartItem = cart.find((c) => c.id === product?.id);
  const remainingStock = cartItem
    ? product.stock - cartItem.qty
    : product?.stock;

  /* ---------- DELETE ---------- */
  const handleDelete = async () => {
    try {
      await API.delete(`/adminpannel/products/${slug}/`);
      showToast("Product deleted ✔");
      setTimeout(() => navigate("/category"), 1200);
    } catch {
      showToast("Delete failed ❌", "error");
    }
  };

  if (loading) return <div className="sp-loading">Loading...</div>;
  if (!product) return <div className="sp-loading">Not found</div>;

  return (
    <div className="sp-page">

      <div className="sp-back" onClick={() => navigate(-1)}>
        ← Back
      </div>

      <div className="sp-card">

        <h2 className="sp-title">{product.name}</h2>

        {/* IMAGE SLIDER */}
        <div className="sp-slider">
          <img
            src={resolveImage(product.images[slide].image)}
            className="sp-img"
            alt=""
          />

          <div className="sp-arrow left" onClick={prevSlide}>❮</div>
          <div className="sp-arrow right" onClick={nextSlide}>❯</div>

          <div className="sp-dots">
            {product.images.map((_, i) => (
              <span
                key={i}
                className={`sp-dot ${i === slide ? "active" : ""}`}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        </div>

        {/* DETAILS */}
        <div className="sp-info">
          <div className="sp-price">₹ {product.price}</div>

          <div className="sp-desc">{product.description}</div>

          <div>
            <strong>Stock:</strong> {remainingStock}
          </div>

          {cartItem && (
            <div style={{ opacity: 0.8 }}>
              In cart: {cartItem.qty}
            </div>
          )}
        </div>

        {/* USER BUTTONS */}
        {!isAdmin && (
          <div className="sp-btn-row">
            <button className="sp-btn-outline">♡ Add to Wishlist</button>

            <button
              className="sp-btn-outline"
              onClick={handleAddToCart}
            >
              🛒 Add to Cart
            </button>
          </div>
        )}

        {/* ADMIN BUTTONS */}
        {isAdmin && (
          <div className="sp-btn-row">
            <button
              className="sp-btn-outline"
              onClick={() =>
                navigate(`/adminpannel/edit-product/${product.slug}`)
              }
            >
              ✏ Edit Product
            </button>

            <button
              className="sp-btn-outline danger"
              onClick={() => setConfirmDelete(true)}
            >
              🗑 Delete Product
            </button>
          </div>
        )}
      </div>

      {/* CONFIRM DELETE POPUP */}
      {confirmDelete && (
        <div className="confirm-overlay">
          <div className="confirm-box">
            <h3>Delete {product.name}?</h3>
            <p>Sure want to delete?</p>

            <div className="confirm-row">
              <button
                className="confirm-btn danger"
                onClick={() => {
                  setConfirmDelete(false);
                  handleDelete();
                }}
              >
                ✔ Yes, Delete
              </button>

              <button
                className="confirm-btn"
                onClick={() => {
                  setConfirmDelete(false);
                  showToast("Delete cancelled", "warning");
                }}
              >
                ✖ Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && <Toast text={toast.text} type={toast.type} />}
    </div>
  );
}
