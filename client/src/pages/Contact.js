import React from 'react';
import { Mail, Phone, MapPin, User, MessageSquare } from 'lucide-react';

function Contact() {
  return (
    <div className="contact-page section-container">
      <div className="section-header">
        <h2>Get in <span>Touch</span></h2>
        <p>Have questions? We're here to help you.</p>
      </div>

      <div className="contact-grid">
        <div className="contact-info">
          <div className="info-item">
            <div className="info-icon-wrapper">
              <Mail color="var(--primary)" />
            </div>
            <div className="info-text">
              <h4>Email Us</h4>
              <p>support@bloodconnect.org</p>
            </div>
          </div>
          <div className="info-item">
            <div className="info-icon-wrapper">
              <Phone color="var(--primary)" />
            </div>
            <div className="info-text">
              <h4>Call Us</h4>
              <p>+1 (555) 123-4567</p>
            </div>
          </div>
          <div className="info-item">
            <div className="info-icon-wrapper">
              <MapPin color="var(--primary)" />
            </div>
            <div className="info-text">
              <h4>Visit Us</h4>
              <p>123 Life Street, New York, NY 10001</p>
            </div>
          </div>
        </div>

        <div className="contact-form-wrapper form-container" style={{margin: 0, width: '100%', maxWidth: '100%'}}>
          <form>
            <div className="form-group">
              <label>Name</label>
              <div className="input-icon-wrapper">
                <User className="input-icon" size={20} />
                <input type="text" placeholder="Your name" required />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <div className="input-icon-wrapper">
                <Mail className="input-icon" size={20} />
                <input type="email" placeholder="Your email" required />
              </div>
            </div>
            <div className="form-group">
              <label>Message</label>
              <div className="input-icon-wrapper" style={{ alignItems: 'flex-start' }}>
                <MessageSquare className="input-icon" size={20} style={{ marginTop: '0.75rem' }} />
                <textarea rows="5" placeholder="How can we help?" required style={{ paddingLeft: '3.2rem' }}></textarea>
              </div>
            </div>
            <button type="submit" className="submit-btn">Send Message</button>
          </form>
        </div>
      </div>
    </div>

  );
}

export default Contact;
