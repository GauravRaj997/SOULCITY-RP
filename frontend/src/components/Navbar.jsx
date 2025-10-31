import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* LOGO - Text Version */}
        <Link to="/" className="navbar-logo">
          <span className="logo-text">SOULCITY RP</span>
        </Link>

        <div className="menu-icon" onClick={() => setIsOpen(!isOpen)}>
          <i className={isOpen ? 'fas fa-times' : 'fas fa-bars'}></i>
        </div>

        <ul className={isOpen ? 'nav-menu active' : 'nav-menu'}>
          <li className="nav-item">
            <Link to="/" className="nav-links" onClick={() => setIsOpen(false)}>
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/factions" className="nav-links" onClick={() => setIsOpen(false)}>
              Factions
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/quick-links" className="nav-links" onClick={() => setIsOpen(false)}>
              Quick Links
            </Link>
          </li>

          <li className="nav-item">
            {user ? (
              <div className="user-menu">
                <span className="user-name">{user.username}</span>
                <button className="nav-links-btn logout" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="nav-links-btn" onClick={() => setIsOpen(false)}>
                  Login
                </Link>
                <Link to="/signup" className="nav-links-btn signup" onClick={() => setIsOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;