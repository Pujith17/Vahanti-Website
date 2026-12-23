import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import PebblePit from './PebblePit';
import './Footer.css';

const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-top">
        <div className="footer-about">
          <Link to="/" className="footer-brand" aria-label="Pebbl home"><Logo stacked /></Link>
          <p>
            Bespoke AI/ML and data software for air cargo terminals. Built in Bengaluru by people
            who understand freight.
          </p>
        </div>

        <nav aria-label="Company">
          <h2>Company</h2>
          <ul>
            <li><Link to="/#about">About Us</Link></li>
            <li><Link to="/#services">Capabilities</Link></li>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/#principles">Principles</Link></li>
            <li><Link to="/#contact">Contact</Link></li>
          </ul>
        </nav>

        <nav aria-label="Connect">
          <h2>Connect</h2>
          <ul>
            <li><a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href="mailto:info@pebbltech.in">Email</a></li>
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h2>Legal</h2>
          <ul>
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms of Service</Link></li>
          </ul>
        </nav>
      </div>

      <p className="footer-legal">
        © 2026 Pebbl Technologies. All rights reserved. Bengaluru, Karnataka, India.
      </p>
    </div>
    <PebblePit />
  </footer>
);

export default Footer;
