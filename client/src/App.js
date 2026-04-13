import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './component/Navbar';
import Footer from './component/Footer';
import Sidebar from './component/Sidebar';
import Home from './pages/Home';
import RegisterDonor from './pages/RegisterDonor';
import SearchDonor from './pages/SearchDonor';
import RequestBlood from './pages/RequestBlood';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import DonorLogin from './pages/DonorLogin';
import DonorDashboard from './pages/DonorDashboard';
import RegisterHospital from './pages/RegisterHospital';
import HospitalLogin from './pages/HospitalLogin';
import HospitalDashboard from './pages/HospitalDashboard';
import RegisteredHospitals from './pages/RegisteredHospitals';
import heroVideo from './assets/D_K_Blood_Cell_Flow_Animation.mp4';
import './App.css';

function AppContent({ isLoading, setIsLoading }) {
  const location = useLocation();
  const [isDonorLoggedIn, setIsDonorLoggedIn] = useState(false);
  const [isHospitalLoggedIn, setIsHospitalLoggedIn] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  useEffect(() => {
    const updateAuthState = () => {
      setIsDonorLoggedIn(!!localStorage.getItem('donorToken'));
      setIsHospitalLoggedIn(!!localStorage.getItem('hospitalToken'));
      setIsAdminLoggedIn(localStorage.getItem('adminToken') === 'true');
    };

    updateAuthState(); // Run once on location change

    window.addEventListener('storage', updateAuthState);
    return () => window.removeEventListener('storage', updateAuthState);
  }, [location]);

  const isLoggedIn = isDonorLoggedIn || isHospitalLoggedIn || isAdminLoggedIn;
  const userRole = isHospitalLoggedIn ? 'hospital' : (isDonorLoggedIn ? 'donor' : (isAdminLoggedIn ? 'admin' : null));
  const isExcludedPage = location.pathname.startsWith('/admin');

  return (
    <>
      <div className="App" data-theme="light">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="global-bg-video"
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="global-bg-overlay"></div>

        {isLoggedIn ? <Sidebar role={userRole} /> : (!isExcludedPage && <Navbar />)}

        <main className={`main-content ${isLoggedIn ? 'with-sidebar' : ''}`}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/donate" element={<RegisterDonor />} />
            <Route path="/find" element={<SearchDonor />} />
            <Route path="/request" element={<RequestBlood />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/donor-login" element={<DonorLogin />} />
            <Route path="/donor-dashboard" element={<DonorDashboard />} />
            <Route path="/register-hospital" element={<RegisterHospital />} />
            <Route path="/hospital-login" element={<HospitalLogin />} />
            <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
            <Route path="/registered-hospitals" element={<RegisteredHospitals />} />
          </Routes>
        </main>

        {!isLoggedIn && !isExcludedPage && <Footer />}
      </div>
    </>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Router>
      <AppContent isLoading={isLoading} setIsLoading={setIsLoading} />
    </Router>
  );
}

export default App;
