import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

import logo from "../assets/logo.png";

function Navbar({ theme, toggleTheme }) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [isDonorLoggedIn, setIsDonorLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('donorToken');
    setIsDonorLoggedIn(!!token);
  }, [location]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const navLinks = [
    { path: "/", label: "Dashboard" },
    { path: "/donate", label: "Donate" },
    { path: "/find", label: "Find Donor" },
    { path: "/request", label: "Request" },
    { path: "/registered-hospitals", label: "Hospitals" },
    { path: "/contact", label: "Support" },
  ];

  return (
    <nav className="glass-nav">
      <div className="nav-container">
        <div className="nav-left">
          <Link to="/" className="nav-logo" onClick={closeMenu}>
            <img src={logo} alt="BloodConnect Icon" className="navbar-logo-img" />
            <span className="logo-text">Blood<span>Connect</span></span>
          </Link>

        </div>

        <button className="mobile-menu-btn" onClick={toggleMenu} aria-label="Toggle Menu">
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <span>{link.label}</span>
            </Link>
          ))}
          <div className="mobile-only-cta">
            {isDonorLoggedIn ? (
              <Link to="/donor-dashboard" className="nav-cta" onClick={closeMenu}>
                Dashboard
              </Link>
            ) : (
              <Link to="/donor-login" className="nav-cta" onClick={closeMenu}>
                Donor Login
              </Link>
            )}
          </div>
        </div>

        <div className="nav-right desktop-only-cta">
          {isDonorLoggedIn ? (
            <Link to="/donor-dashboard" className="nav-cta">
              Dashboard
            </Link>
          ) : (
            <Link to="/donor-login" className="nav-cta">
              Donor Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

