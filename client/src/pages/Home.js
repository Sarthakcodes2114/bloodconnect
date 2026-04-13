import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck, Users, Droplets, Info, HeartPulse, Calendar, UserCheck, MapPin } from 'lucide-react';
import './Home.css';
import awarenessVideo from '../assets/Blood_Donation_Awareness_Video_Generation.mp4';

function Home() {
  const [camps, setCamps] = useState([]);

  useEffect(() => {
    const fetchCamps = async () => {
      // Camps fetch removed
    };
    fetchCamps();
  }, []);
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        } else {
          entry.target.classList.remove('active'); // Remove to allow repeat on scroll back
        }
      });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal-left, .reveal-right');
    revealElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1>Be the <span>Reason</span> for someone's heartbeat.</h1>
            <p>Your small donation can make a big difference. Join our community of life-savers today and help us bridge the gap between donors and those in need.</p>
            <div className="hero-btns">
              <Link to="/donate" className="btn-primary">Become a Donor</Link>
              <Link to="/find" className="btn-secondary">Find a Donor</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="video-section">
        <video className="awareness-video" autoPlay loop muted playsInline controls>
          <source src={awarenessVideo} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      <div className="content-wrapper">
        <div className="impact-stats">
          <div className="stat-card reveal-left">
            <h2>1k+</h2>
            <p>Active Donors</p>
          </div>
          <div className="stat-card reveal-left">
            <h2>5k+</h2>
            <p>Lives Saved</p>
          </div>
          <div className="stat-card reveal-right">
            <h2>24/7</h2>
            <p>Support</p>
          </div>
          <div className="stat-card reveal-right">
            <h2>150+</h2>
            <p>Locations</p>
          </div>
        </div>
      </div>

      <section className="features-section">
        <h2 className="section-title">Why Choose <span>BloodConnect?</span></h2>
        <div className="features-grid">
          <FeatureCard 
            className="reveal-left"
            icon={<ShieldCheck className="feature-icon" size={32} />} 
            title="Safe & Secure" 
            desc="We ensure the highest standards of safety for both donors and recipients."
          />
          <FeatureCard 
            className="reveal-left"
            icon={<Activity className="feature-icon" size={32} />} 
            title="Quick Match" 
            desc="Our smart algorithm finds the nearest available donor in seconds."
          />
          <FeatureCard 
            className="reveal-right"
            icon={<Users className="feature-icon" size={32} />} 
            title="Verified Donors" 
            desc="Every donor on our platform is thoroughly verified and screened."
          />
          <FeatureCard 
            className="reveal-right"
            icon={<HeartPulse className="feature-icon" size={32} />} 
            title="Life-Saving Impact" 
            desc="Supports a network that has collected over 1,285,000 units of blood."
          />
        </div>
      </section>

      <section className="facts-section">
        <h2 className="section-title">Blood Donation <span>Facts</span></h2>
        <div className="facts-grid">
          <FactCard 
            className="reveal-left"
            icon={<Droplets className="fact-icon" size={28} />} 
            title="High Demand, Low Supply" 
            desc="More than 38,000 blood donations are needed daily, yet donations often fall short of demand, particularly in developing regions."
          />
          <FactCard 
            className="reveal-right"
            icon={<Activity className="fact-icon" size={28} />} 
            title="The Donation Process" 
            desc="A standard donation collects about 1 pint (approx. 470-500 mL) of blood, while a person has roughly 10 units in their body."
          />
          <FactCard 
            className="reveal-left"
            icon={<Calendar className="fact-icon" size={28} />} 
            title="Frequency" 
            desc="Healthy donors can donate blood every three months."
          />
          <FactCard 
            className="reveal-right"
            icon={<UserCheck className="fact-icon" size={28} />} 
            title="Eligibility" 
            desc="Generally, donors must be at least 17-18 years old, weigh at least 110 pounds (50 kg), and be in good health."
          />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, desc, className }) {
  return (
    <div className={`feature-card ${className}`}>
      <div className="feature-icon-wrapper">{icon}</div>
      <h3 className="feature-card-title">{title}</h3>
      <p className="feature-card-desc">{desc}</p>
    </div>
  );
}

function FactCard({ icon, title, desc, className }) {
  return (
    <div className={`fact-card ${className}`}>
      <div className="fact-icon-wrapper">{icon}</div>
      <div className="fact-content">
        <h3 className="fact-title">{title}</h3>
        <p className="fact-desc">{desc}</p>
      </div>
    </div>
  );
}

export default Home;
