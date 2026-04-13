import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Home, Heart, Search, Droplet, Phone, LogOut, User } from "lucide-react";

import logo from "../assets/logo.png";
import "./Sidebar.css";

function Sidebar({ role }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    if (role === 'admin') {
      const adminName = localStorage.getItem('adminUsername');
      setUserInfo({ name: adminName || 'Administrator' });
      return;
    }
    const infoKey = role === 'hospital' ? 'hospitalInfo' : 'donorInfo';
    const info = localStorage.getItem(infoKey);
    if (info) {
      setUserInfo(JSON.parse(info));
    } else {
      setUserInfo(null);
    }
  }, [role]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  // Based on the recently updated navbar names
  let navLinks = [
    { path: "/", label: "Dashboard", icon: <Home size={20} /> },
    { path: "/request", label: "Need Blood", icon: <Droplet size={20} /> },
    { path: "/contact", label: "Reach Us", icon: <Phone size={20} /> },
  ];

  if (role === 'admin') {
    navLinks = [
      { path: "/admin", label: "Change Admin", icon: <User size={20} /> },
      { path: "/", label: "Site View", icon: <Home size={20} /> },
      { path: "/request", label: "Global Requests", icon: <Droplet size={20} /> },
    ];
  }

  const handleLogout = () => {
    if (role === 'hospital') {
      localStorage.removeItem("hospitalToken");
      localStorage.removeItem("hospitalInfo");
      navigate("/hospital-login");
    } else if (role === 'admin') {
      localStorage.removeItem("adminToken");
      navigate("/admin");
    } else {
      localStorage.removeItem("donorToken");
      localStorage.removeItem("donorInfo");
      navigate("/");
    }
    closeSidebar();
    window.location.reload(); // Refresh to update App.js layout
  };

  return (
    <>
      {!isOpen && (
        <button className="mobile-sidebar-btn" onClick={toggleSidebar} aria-label="Toggle Sidebar">
          <Menu size={28} />
        </button>
      )}

      <div className={`sidebar-container ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="sidebar-logo" onClick={closeSidebar}>
            <img src={logo} alt="BloodConnect Icon" className="sidebar-logo-img" />
            <span className="logo-text" style={{ fontSize: '1.4rem' }}>Blood<span>Connect</span></span>
          </Link>
        </div>

        <div className="sidebar-profile">
          <div className="sidebar-avatar">
            {userInfo?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <p className="sidebar-greeting">Hello, <span>{userInfo?.name || 'User'}</span></p>
        </div>

        <nav className="sidebar-nav">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <div className="sidebar-link-icon">{link.icon}</div>
              <span>{link.label}</span>
            </Link>
          ))}
          <Link
            to={role === 'hospital' ? '/hospital-dashboard' : (role === 'admin' ? '/admin' : '/donor-dashboard')}
            className={`sidebar-link ${location.pathname === (role === 'hospital' ? '/hospital-dashboard' : (role === 'admin' ? '/admin' : '/donor-dashboard')) ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <div className="sidebar-link-icon"><User size={20} /></div>
            <span>{role === 'hospital' ? 'Hospital Portal' : (role === 'admin' ? 'Admin Panel' : 'My Account')}</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {isOpen && <div className="sidebar-overlay" onClick={closeSidebar}></div>}
    </>
  );
}

export default Sidebar;
