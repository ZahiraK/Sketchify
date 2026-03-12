import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/theme.css";

export default function Header() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // Handle hash navigation on page load
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && window.location.pathname === "/") {
      // Small delay to ensure the page is rendered
      setTimeout(() => {
        scrollToSection(hash);
      }, 100);
    }
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleNavClick = (item) => {
    if (item.name === "Home") {
      window.location.href = "/";
    } else if (item.name === "Explore") {
      // Check if we're on the landing page
      if (window.location.pathname === "/") {
        scrollToSection("featured");
      } else {
        window.location.href = "/#featured";
      }
    } else if (item.name === "Live") {
      // Check if we're on the landing page
      if (window.location.pathname === "/") {
        scrollToSection("livesession");
      } else {
        window.location.href = "/#livesession";
      }
    } else if (item.name === "Artists") {
      // Check if we're on the landing page
      if (window.location.pathname === "/") {
        scrollToSection("forarticle");
      } else {
        window.location.href = "/#forarticle";
      }
    } else {
      window.location.href = item.to;
    }
    setOpen(false); // Close mobile menu after click
  };

  const links = [
    { name: "Home", to: "/" },
    { name: "Explore", to: "/featured" },
    { name: "Live", to: "/live" },
    { name: "Artists", to: "/artists" },
    { name: "MarketPlace", to: "/marketplace" },
  ];

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo */}
        <div className="logo">
          <button
            onClick={() => (window.location.href = "/")}
            style={{
              textDecoration: "none",
              color: "inherit",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "inherit",
            }}
          >
            Sketchify
          </button>
        </div>

        {/* Desktop nav */}
        <nav className="nav-desktop">
          {links.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavClick(item)}
              style={{
                textDecoration: "none",
                color: "inherit",
                padding: "0.5rem 1rem",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              {item.name}
            </button>
          ))}
        </nav>

        {/* Desktop buttons */}
        <div className="header-buttons">
          <button
            className="btn-outline"
            onClick={() => (window.location.href = "/auth")}
          >
            Login
          </button>
          <button
            className="btn-primary"
            onClick={() => navigate("/auth", { state: { view: "register" } })}
          >
            Sign Up
          </button>
        </div>

        {/* Mobile menu button */}
        <button className="menu-btn" onClick={() => setOpen(!open)}>
          ☰
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="mobile-menu">
          {links.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavClick(item)}
              style={{
                textDecoration: "none",
                color: "inherit",
                padding: "0.5rem 1rem",
                display: "block",
                background: "none",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                width: "100%",
              }}
            >
              {item.name}
            </button>
          ))}

          <button
            className="btn-outline"
            onClick={() => (window.location.href = "/auth")}
          >
            Login
          </button>
          <button
            className="btn-primary"
            onClick={() => navigate("/auth", { state: { view: "register" } })}
          >
            Sign Up
          </button>
        </div>
      )}
    </header>
  );
}
