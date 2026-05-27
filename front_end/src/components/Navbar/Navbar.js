import React from "react";
import "./Navbar.css";
import { useNavigate } from "react-router-dom";
import navbar_logo from "../../assets/fed_net_logo.png";

function Navbar() {
  const navigate = useNavigate();
  const sessionToken = localStorage.getItem("sessionToken");

  return (
    <div className="navbar">
      <div className="navbar-logo">
        <img src={navbar_logo} alt="FedNet Logo" className="navbar-logo" />
        <p className="logo_name">
          <span className="fed">Fed</span>
          <span className="net">Net</span>
        </p>
      </div>
      <div className="navbar-links">
        <a href="/">Home</a>
        <a href="#docs">Documentation</a>
        <a href="#notification">Events</a>
        <a href="/fednetdownload">Download</a>
        {sessionToken ? (
          <button className="navbar-btn" onClick={() => navigate("/dashboard")}>
            User
          </button>
        ) : (
          <button className="navbar-btn" onClick={() => navigate("/auth")}>
            Sign Up
          </button>
        )}
      </div>
    </div>
  );
}

export default Navbar;
