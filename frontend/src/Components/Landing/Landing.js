import React from "react";
import { motion } from "framer-motion";
import "./Landing.css";
import About from "../About/About";

export default function Landing() {

  const scrollToAbout = () => {
    const aboutSection = document.getElementById("about-section");
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="page-shell">   {/* ✅ FIXED WRAPPER */}
      <div className="landing-container">

        {/* 💫 Fullscreen Hero Section */}
        <section id="home" className="hero-section">
          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            Experience the <span className="ai-text">AI</span> &{" "}
            <span className="vr-text">VR</span> Future of Shopping
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 1 }}
          >
            Step into a world where <span className="highlight">innovation</span>{" "}
            meets <span className="highlight">imagination</span>.
          </motion.p>

          <motion.button
            className="explore-btn"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}
            onClick={scrollToAbout}
          >
            Explore Products
          </motion.button>

          {/* 🔻 Scroll Indicator */}
          <div className="scroll-indicator" onClick={scrollToAbout}>
            <span></span>
          </div>
        </section>

        {/* 🌐 About Section */}
        <section id="about-section" className="about-scroll-section">
          <About />
        </section>

      </div>
    </div>
  );
}
