import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { CartProvider } from "./CartContext";
import { ToastProvider } from "./ToastContext";   // ✅ add this

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <ToastProvider>          {/* ✅ Toast context first */}
      <CartProvider>         {/* 🛒 Cart context next */}
        <App />
      </CartProvider>
    </ToastProvider>
  </React.StrictMode>
);
