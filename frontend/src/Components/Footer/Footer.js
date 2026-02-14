import React from "react";
import "./Footer.css";
import { FaInstagram, FaLinkedin, FaTwitter, FaYoutube } from "react-icons/fa";

export default function Footer() {
  return (
    <div className="footer-wrapper">

      <footer className="footer-container">

        {/* ===== BRAND COLUMN ===== */}
        <div className="footer-col">
          <h2 className="footer-brand">StackyDrop</h2>
          <p className="footer-text">
            Blending <span className="highlight-cyan">AI precision</span> with{" "}
            <span className="highlight-purple">VR imagination</span> — 
            redefining the future of digital shopping.
          </p>

          <div className="footer-social">
            <FaInstagram />
            <FaLinkedin />
            <FaTwitter />
            <FaYoutube />
          </div>
        </div>

        {/* ===== QUICK LINKS COLUMN ===== */}
        <div className="footer-col">
          <h3 className="footer-title">Quick Links</h3>
          <ul className="footer-links">
            <li><a href="/">Home</a></li>
            <li><a href="/about">About</a></li>
            <li><a href="/category">Category</a></li>
            <li><a href="/contact">Contact</a></li>
          </ul>
        </div>

        {/* ===== CONTACT COLUMN ===== */}
        <div className="footer-col">
          <h3 className="footer-title">Contact Us</h3>
          <p className="footer-contact">support@stackydrop.com</p>
          <p className="footer-contact">+91 98765 43210</p>
          <p className="footer-contact">Kannur, Kerala, India</p>
        </div>

      </footer>

      <div className="footer-bottom">
        © {new Date().getFullYear()} StackyDrop. All rights reserved.
      </div>

    </div>
  );
}
