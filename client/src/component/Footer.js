import React from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  Mail,
  MapPin,
  Phone,
  Facebook,
  Twitter,
  Linkedin
} from "lucide-react";
import logo from "../assets/logo.png";
import "./Footer.css";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-glass">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Brand Section */}
          <div className="footer-section brand-section">
            <Link to="/" className="footer-logo">
              <img src={logo} alt="BloodConnect Icon" className="footer-logo-img" />
              <span className="logo-text">Blood<span>Connect</span></span>
            </Link>
            <p className="footer-description">
              Connecting heroes with those in need. Our platform makes blood donation seamless,
              safe, and life-saving for everyone, everywhere.
            </p>
            <div className="social-links">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Twitter">
                <Twitter size={20} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section links-section">
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-links">
              <li><Link to="/">Dashboard</Link></li>
              <li><Link to="/donate">Become a Donor</Link></li>
              <li><Link to="/find">Find a Donor</Link></li>
              <li><Link to="/request">Blood Request</Link></li>
              <li><Link to="/contact">Support</Link></li>
            </ul>
          </div>

          {/* Contact Section */}
          <div className="footer-section contact-section">
            <h3 className="footer-heading">Get in Touch</h3>
            <ul className="contact-info">
              <li>
                <Mail size={18} className="info-icon" />
                <span>support@bloodconnect.com</span>
              </li>
              <li>
                <Phone size={18} className="info-icon" />
                <span>+91 98765 43210</span>
              </li>
              <li>
                <MapPin size={18} className="info-icon" />
                <span>123 Life Street, Wellness Tower, Mumbai, India</span>
              </li>
            </ul>
          </div>

          {/* Newsletter / CTA Section */}
          <div className="footer-section cta-section">
            <h3 className="footer-heading">Emergency?</h3>
            <p>Every drop counts. Register today and be the reason someone smiles again.</p>
            <Link to="/donate" className="footer-cta-btn">
              <Heart size={18} />
              <span>Donate Now</span>
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} BloodConnect. All Rights Reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
