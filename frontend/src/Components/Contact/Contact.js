import React, { useState } from "react";
import { motion } from "framer-motion";
import "./Contact.css";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:1000/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("✅ Your call request has been sent successfully!");
        setFormData({ name: "", phone: "", message: "" });
      } else {
        alert("❌ Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("⚠️ Server error. Please try later.");
    }
  };

  return (
    <div className="page-shell">
    <div className="contact-wrapper">
      
      {/* 🌟 Header */}
      <motion.div
        className="contact-header"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1>
          Contact <span className="gradient-text">StackyDrop</span>
        </h1>
        <p>
          We’d love to hear from you — whether it’s an inquiry, collaboration, or feedback!
        </p>
      </motion.div>

      {/* 🗺️ Map Section */}
      <motion.div
        className="map-container"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
      >
        <iframe
          title="Kannur Map"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3915.602098867672!2d75.3551439!3d11.8744778!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba1bf90c0000001%3A0xb18b505203d3e9f0!2sKannur%2C%20Kerala!5e0!3m2!1sen!2sin!4v1709552000000!5m2!1sen!2sin"
          allowFullScreen
          loading="lazy"
        ></iframe>
      </motion.div>

      {/* 💬 Contact Form */}
      <motion.div
        className="contact-form-container"
        initial={{ opacity: 0, y: 80 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        <motion.form
          className="contact-form"
          onSubmit={handleSubmit}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.input
            type="text"
            name="name"
            placeholder="Your Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <motion.input
            type="tel"
            name="phone"
            placeholder="Your Contact Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <motion.textarea
            name="message"
            rows="4"
            placeholder="Write your inquiry..."
            value={formData.message}
            onChange={handleChange}
            required
          ></motion.textarea>

          <motion.button
            className="send-btn"
            type="submit"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
          >
            🚀 Send Call Request
          </motion.button>
        </motion.form>
      </motion.div>
    </div>
    </div>
  );
}
