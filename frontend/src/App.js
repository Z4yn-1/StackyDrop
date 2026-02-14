import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

import Landing from "./Components/Landing/Landing";
import UserUpdate from "./Components/Landing/UserUpdate";
import Register from "./Components/Register";
import Navbar from "./Components/Navbar/Navbar";
import About from "./Components/About/About";
import Footer from "./Components/Footer/Footer";
import Contact from "./Components/Contact/Contact";
import AdminDashboard from "./AdminDashbord/AdminDashbord";
import './App.css';
import './Global.css';
import Leads from "./AdminDashbord/Leads";
import Category from "./Category/Category";
import Add from "./Category/Add";
import ProductList from "./Products/ProductList";
import AddProduct from "./Products/AddProducts";
import SingleProduct from "./Products/SingleProduct";
import EditProduct from "./Products/EditProduct";
import MyCart from "./Products/MyCart";


// ✅ Component that conditionally shows Navbar
function ConditionalNavbar() {
  const location = useLocation();

  // Routes where NAVBAR should be hidden
  const noNavbarRoutes = ["/register"];

  const shouldHideNavbar = noNavbarRoutes.includes(location.pathname);

  return !shouldHideNavbar ? <Navbar /> : null;
}


// ✅ Component that conditionally shows Footer
function ConditionalFooter() {
  const location = useLocation();

  // Routes where FOOTER should be hidden
  const noFooterRoutes = ["/register"];   // ← You can add more later

  const shouldHideFooter = noFooterRoutes.includes(location.pathname);

  return !shouldHideFooter ? <Footer /> : null;
}



function App() {
  useEffect(() => {
    const token = localStorage.getItem("access");

    if (token) {
      try {
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        if (decoded.exp < currentTime) {
          console.warn("⚠️ Token expired. Logging out...");
          localStorage.clear();
          window.location.href = "/register";
        }
      } catch (err) {
        console.error("Token decode error:", err);
        localStorage.clear();
        window.location.href = "/register";
      }
    }
  }, []);

  return (
    <Router>

      {/* ✅ Navbar only shows on allowed pages */}
      <ConditionalNavbar />

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register />} />
        <Route path="/update" element={<UserUpdate />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/category" element={<Category />} />
        <Route path="/adminpannel/add-category" element={<Add />} />
        <Route path="/adminpannel/products/:categorySlug" element={<ProductList />} />
        <Route path="/adminpannel/add-product" element={<AddProduct />} />
        <Route path="/product/:slug" element={<SingleProduct />} />
        <Route path="/adminpannel/edit-product/:slug" element={<EditProduct />}/>
        <Route path="/my-cart" element={<MyCart />} />


      </Routes>

      {/* ✅ Footer only shows on allowed pages */}
      <ConditionalFooter />

    </Router>
  );
}

export default App;
