import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import FingerPrint from "./FingerPrint/FingerPrint";
import "./Register.css";
import Toast from "../Toast";

export default function Register() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
    place: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [toast, setToast] = useState(null);

  const navigate = useNavigate();

  const showToast = (msg, type = "error") => {
    setToast({ text: msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (mode === "register") {
      if (!form.username || form.username.length < 3)
        e.username = "Enter a username (3+ chars)";
      if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email))
        e.email = "Enter a valid email";
      if (!form.password || form.password.length < 4)
        e.password = "Password must be 4+ characters";
      if (!form.phone) e.phone = "Phone is required";
      if (!form.place) e.place = "Place is required";
    } else {
      if (!form.username) e.username = "Username required";
      if (!form.password) e.password = "Password required";
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const eobj = validate();
    setErrors(eobj);
    if (Object.keys(eobj).length !== 0) return;
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await API.post("/register/", form);
        showToast("Registration successful!", "success");

        setForm({
          username: "",
          email: "",
          password: "",
          phone: "",
          place: "",
        });

        setMode("login");
      } else {
        const res = await API.post("/login/", {
          username: form.username,
          password: form.password,
        });

        // Save login data
        localStorage.setItem("access", res.data.token.access);
        localStorage.setItem("refresh", res.data.token.refresh);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        localStorage.setItem("is_admin", res.data.is_admin);

        setForm({
          username: "",
          email: "",
          password: "",
          phone: "",
          place: "",
        });

        setShowAnimation(true);

        // Redirect after fingerprint animation
        setTimeout(() => {
          if (res.data.is_admin) {
            navigate("/admin-dashboard");
          } else {
            navigate("/");
          }
        }, 3000);
      }
    } catch (err) {
      console.error(err);
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Invalid username or password";

      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (mode === "login") navigate("/");
    else setMode("login");
  };

  if (showAnimation) {
    return (
      <div className="vr-wrap">
        <div
          className="stage"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
          }}
        >
          <FingerPrint />
        </div>
      </div>
    );
  }

  return (
    <div className="vr-wrap">

      {/* ✅ Toast must be inside here */}
      {toast && <Toast text={toast.text} type={toast.type} />}

      <div className="particles" />
      <div className="stage">
        <div className="podium">
          <div className="back-arrow" onClick={handleBack}>
            ←
          </div>

          <div className="vr-holo">
            <div className="logo-plate">
              <div className="mark">SD</div>
            </div>
            <div>
              <h1>StackyDrop</h1>
              <p>
                {mode === "login"
                  ? "Welcome back! Sign in to continue."
                  : "Create your account to get started."}
              </p>
            </div>
          </div>

          <div className="card">
            <div className="switch">
              <div
                className={`pill ${mode === "login" ? "active" : ""}`}
                onClick={() => setMode("login")}
              >
                Sign In
              </div>
              <div
                className={`pill ${mode === "register" ? "active" : ""}`}
                onClick={() => setMode("register")}
              >
                Register
              </div>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" autoComplete="off">
              <div className="field">
                <input
                  className="bubble-input"
                  name="username"
                  placeholder="Username"
                  onChange={handleChange}
                  value={form.username}
                />
                {errors.username && (
                  <div className="error">{errors.username}</div>
                )}
              </div>

              {mode === "register" && (
                <>
                  <div className="field">
                    <input
                      className="bubble-input"
                      name="email"
                      type="email"
                      placeholder="Email"
                      onChange={handleChange}
                      value={form.email}
                    />
                    {errors.email && (
                      <div className="error">{errors.email}</div>
                    )}
                  </div>

                  <div className="field row-2">
                    <div className="field-inline">
                      <input
                        className="bubble-input"
                        name="phone"
                        placeholder="Phone"
                        onChange={handleChange}
                        value={form.phone}
                      />
                      {errors.phone && (
                        <div className="error">{errors.phone}</div>
                      )}
                    </div>

                    <div className="field-inline">
                      <input
                        className="bubble-input"
                        name="place"
                        placeholder="Place"
                        onChange={handleChange}
                        value={form.place}
                      />
                      {errors.place && (
                        <div className="error">{errors.place}</div>
                      )}
                    </div>
                  </div>
                </>
              )}

              <div className="field">
                <input
                  className="bubble-input"
                  name="password"
                  type="password"
                  placeholder="Password"
                  onChange={handleChange}
                  value={form.password}
                />
                {errors.password && (
                  <div className="error">{errors.password}</div>
                )}
              </div>

              <button className="btn" type="submit" disabled={loading}>
                {loading
                  ? "Processing..."
                  : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
