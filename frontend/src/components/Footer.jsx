import React from 'react';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>SoulCity RP</h3>
          <p>Experience the ultimate GTA RP community</p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/factions">Factions</a></li>
            <li><a href="/quick-links">Links</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Community</h4>
          <ul>
            <li><a href="#discord">Discord</a></li>
            <li><a href="#rules">Rules</a></li>
            <li><a href="#support">Support</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2024 Soul City RP. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;