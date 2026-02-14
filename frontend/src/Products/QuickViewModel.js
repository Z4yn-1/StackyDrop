import React, { useEffect, useState } from "react";
import API from "../api";
import "./QuickViewModel.css";
import { useCart } from "../CartContext";
import { useToast } from "../ToastContext";   // ✅ toast

export default function QuickViewModal({
  slug,
  onClose,
  onWishlistToggle,
  wishlistIds = [],
}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const { setCart } = useCart();
  const { showToast } = useToast();            // ✅ toast hook

  const BACKEND =
    process.env.REACT_APP_API_BASE || "http://127.0.0.1:1000";

  const getImg = (path) => {
    if (!path) return "/placeholder.png";
    if (path.startsWith("http")) return path;
    if (!path.startsWith("/")) path = "/" + path;
    if (!path.startsWith("/media")) path = "/media" + path;
    return BACKEND + path;
  };

  // LOAD PRODUCT DATA
  useEffect(() => {
    if (!slug) return;

    (async () => {
      try {
        setLoading(true);
        const res = await API.get(`/adminpannel/products/${slug}/`);
        setProduct(res.data);
      } catch (err) {
        console.error("QuickView error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (!slug) return null;

  return (
    <div className="qv-overlay" onClick={onClose}>
      <div className="qv-box" onClick={(e) => e.stopPropagation()}>
        
        {/* CLOSE */}
        <button className="qv-close" onClick={onClose}>✕</button>

        {/* LOADER */}
        {loading && <div className="qv-loading">Loading…</div>}

        {/* CONTENT */}
        {!loading && product && (
          <div className="qv-content">

            {/* LEFT IMAGES */}
            <div className="qv-left">
              {product.images?.length ? (
                product.images.map((img) => (
                  <img
                    key={img.id}
                    className="qv-img"
                    src={getImg(img.image)}
                    alt={product.name}
                  />
                ))
              ) : (
                <div className="qv-noimg">No image available</div>
              )}
            </div>

            {/* RIGHT */}
            <div className="qv-right">

              <h2 className="qv-title">{product.name}</h2>

              <div className="qv-price">₹ {product.price}</div>

              <p className="qv-desc">
                {product.description || "No description"}
              </p>

              <div className="qv-actions">

                {/* WISHLIST */}
                <button
                  className={`qv-wish ${
                    wishlistIds.includes(product.id) ? "active" : ""
                  }`}
                  onClick={() => onWishlistToggle?.(product.id)}
                >
                  {wishlistIds.includes(product.id) ? "♥ Saved" : "♡ Save"}
                </button>

                {/* ADD TO CART */}
                <button
                  className="qv-cart"
                  onClick={() => {

                    setCart(prev => {

                      const exists = prev.find(p => p.id === product.id);

                      // if exists → increase quantity
                      if (exists) {

                        const maxStock = product.stock ?? 9999;

                        if (exists.qty >= maxStock) {
                          showToast("⚠️ Max stock reached", "warning");
                          return prev;
                        }

                        showToast("Quantity increased 👍", "success");

                        return prev.map(p =>
                          p.id === product.id
                            ? { ...p, qty: p.qty + 1 }
                            : p
                        );
                      }

                      // add new product
                      showToast("🛒 Added to cart", "success");

                      return [
                        ...prev,
                        {
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          stock: product.stock,
                          image: product.images?.[0]?.image || "",
                          qty: 1
                        }
                      ];
                    });
                  }}
                >
                  🛒 Add to Cart
                </button>

                {/* FULL DETAILS PAGE */}
                <button
                  className="qv-view"
                  onClick={() => {
                    onClose();
                    window.location.href = `/product/${product.slug}`;
                  }}
                >
                  View Full Details →
                </button>

              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
