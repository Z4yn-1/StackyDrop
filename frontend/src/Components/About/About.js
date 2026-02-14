import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./About.css";

export default function About() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    const user = localStorage.getItem("user");
    if (user) {
      navigate("/category");
    } else {
      navigate("/register");
    }
  };

  const sections = [
    {
      title: "Our Vision",
      text: "StackyDrop envisions a shopping universe powered by immersive technologies. We merge Artificial Intelligence and Virtual Reality to let customers experience the feel, look, and fit of products before purchase — creating confidence and excitement.",
      image:
        "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "Innovation at Core",
      text: "Every pixel, every motion, and every decision at StackyDrop is driven by innovation. Our AI predicts preferences while VR crafts immersive journeys — making digital shopping beautifully human.",
      image:
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "Empowering Creators",
      text: "We empower creators and brands to showcase products in interactive 3D spaces, boosting engagement and transforming e-commerce into experience-commerce.",
      image:
        "https://images.unsplash.com/photo-1600181951676-3c5b4b52c19c?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "The Future of Shopping",
      text: "With StackyDrop, the future of e-commerce isn’t just seen — it’s experienced. We’re crafting the bridge between imagination and reality, one product at a time.",
      image:
        "https://images.unsplash.com/photo-1534126511673-b6899657816a?auto=format&fit=crop&w=1200&q=80",
    },
  ];

  return (
    <div className="page-shell">
      <div className="about-wrapper">

        <motion.div
          className="about-header"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="about-title">
            About <span className="gradient-text">StackyDrop</span>
          </h1>
          <p className="about-subtitle">
            Blending AI precision with VR imagination — redefining how the world shops.
          </p>
        </motion.div>

        <div className="about-sections">
          {sections.map((sec, i) => (
            <motion.div
              key={i}
              className={`about-row ${i % 2 === 0 ? "normal" : "reverse"}`}
              initial={{ opacity: 0, x: i % 2 === 0 ? -100 : 100 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, type: "spring" }}
            >
              <motion.div className="about-text" whileHover={{ scale: 1.02 }}>
                <h2>{sec.title}</h2>
                <p>{sec.text}</p>
              </motion.div>

              <motion.div
                className="about-image"
                whileHover={{ scale: 1.05, rotate: 1 }}
                transition={{ type: "spring", stiffness: 120 }}
              >
                <img
                  src={sec.image}
                  alt={sec.title}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src =
                      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80";
                  }}
                />
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="about-footer"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <h3>Join the Future of Digital Shopping 🚀</h3>
          <button className="about-btn" onClick={handleGetStarted}>
            Get Started
          </button>
        </motion.div>

      </div>
    </div>
  );
}
