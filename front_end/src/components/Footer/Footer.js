import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer-container">
      <div className="footer-content">
        <div className="footer-links">
          <p>
            <a href="/about" className="footer-link">
              About
            </a>
          </p>

          <p>
            {" "}
            <a href="/privacy" className="footer-link">
              Privacy Policy
            </a>
          </p>

          <p>
            <a href="/contact" className="footer-link">
              Contact
            </a>
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <p className="cp">&copy; 2025 FedNet. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
