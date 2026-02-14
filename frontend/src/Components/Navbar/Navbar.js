import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const adminFlag = localStorage.getItem("is_admin") === "true";

    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAdmin(adminFlag);
    }
  }, []);

  useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem("user");
      const adminFlag = localStorage.getItem("is_admin") === "true";

      if (storedUser) {
        setUser(JSON.parse(storedUser));
        setIsAdmin(adminFlag);
      }
    };

    window.addEventListener("storage-change", loadUser);
    return () => window.removeEventListener("storage-change", loadUser);
  }, []);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/register");
  };

  return (
    <>
      <div className="navbar-outer">
        <nav className="navbar">
          {/* LEFT LOGO */}
          <div className="navbar-left">
            <div className="logo-section" onClick={() => navigate("/")}>
              <div className="logo-box">SD</div>
              <h1 className="logo-text">StackyDrop</h1>
            </div>
          </div>

          {/* CENTER NAV */}
          <div className="navbar-center">
            <div className="nav-links">
              <button
                className={`nav-btn ${isActive("/") ? "active" : ""}`}
                onClick={() => navigate("/")}
              >
                Home
              </button>

              <button
                className={`nav-btn ${isActive("/category") ? "active" : ""}`}
                onClick={() => navigate("/category")}
              >
                Category
              </button>

              <button
                className={`nav-btn ${isActive("/about") ? "active" : ""}`}
                onClick={() => navigate("/about")}
              >
                About
              </button>

              <button
                className={`nav-btn ${isActive("/contact") ? "active" : ""}`}
                onClick={() => navigate("/contact")}
              >
                Contact
              </button>

              {/* My Cart */}
              <button
                className={`nav-btn ${isActive("/cart") ? "active" : ""}`}
                onClick={() => navigate("/my-cart")}
              >
                🛒 My Cart
              </button>

              {/* My Orders */}
              <button
                className={`nav-btn ${isActive("/orders") ? "active" : ""}`}
                onClick={() => navigate("/orders")}
              >
                📦 My Orders
              </button>
            </div>
          </div>

          {/* RIGHT USER */}
          <div className="navbar-right">
            <div
              className="hamburger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              ☰
            </div>

            {!user ? (
              <div className="auth-buttons">
                <button className="login-btn" onClick={() => navigate("/register")}>
                  Login
                </button>
                <button className="register-btn" onClick={() => navigate("/register")}>
                  Register
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`user-info ${dropdownOpen ? "dropdown-open" : ""}`}
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/4140/4140048.png"
                    className="user-avatar"
                    alt="User"
                  />
                  <span className="user-name">
                    {user.username}
                    {isAdmin && <span className="admin-badge">Admin</span>}
                  </span>
                </div>

                {/* DROPDOWN */}
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      className="dropdown-new"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="dropdown-content">
                        <div className="dropdown-top">
                          <img
                            src="https://cdn-icons-png.flaticon.com/512/4140/4140048.png"
                            className="dropdown-avatar-new"
                            alt="User"
                          />

                          <div className="dropdown-user-info-new">
                            <h4>{user.username}</h4>
                            <p>{user.email}</p>
                            <p>{user.place}</p>
                            <p>{user.phone}</p>
                          </div>
                        </div>

                        {/* ADMIN BUTTONS */}
                        {isAdmin && (
                          <button
                            className="dropdown-inquiry-btn"
                            onClick={() => navigate("/admin-dashboard")}
                          >
                            📞 View Inquiries
                          </button>
                        )}

                        {isAdmin && (
                          <button
                            className="dropdown-inquiry-btn"
                            onClick={() => navigate("/leads")}
                          >
                            📁 View Leads
                          </button>
                        )}

                        {/* USER UPDATE PROFILE */}
                        {!isAdmin && (
                          <button
                            className="dropdown-inquiry-btn"
                            onClick={() => navigate("/update")}
                          >
                            📝 Update Profile
                          </button>
                        )}

                        {/* ❤️ NEW — WISHLIST BUTTON */}
                        <button
                          className="dropdown-inquiry-btn"
                          onClick={() => navigate("/wishlist")}
                        >
                          ❤️ My Wishlist
                        </button>

                        {/* LOGOUT */}
                        <button className="logout-btn-new" onClick={handleLogout}>
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </nav>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button onClick={() => navigate("/")}>Home</button>
            <button onClick={() => navigate("/category")}>Category</button>
            <button onClick={() => navigate("/about")}>About</button>
            <button onClick={() => navigate("/contact")}>Contact</button>
            <button onClick={() => navigate("/cart")}>🛒 My Cart</button>
            <button onClick={() => navigate("/orders")}>📦 My Orders</button>
            <button onClick={() => navigate("/wishlist")}>❤️ My Wishlist</button>

            {user && (
              <button onClick={handleLogout} style={{ color: "#ff4d4d" }}>
                Logout
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
