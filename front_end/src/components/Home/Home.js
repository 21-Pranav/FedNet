import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar/Navbar";
import Feature from "../Feature/Feature";
import Footer from "../Footer/Footer";
import Notification from "../Notification/Notification";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Home.css";
import logo from "../../assets/fed_net_logo.png";
const apiUrl = process.env.REACT_APP_API_URL;

function Home() {
  const navigate = useNavigate();
  const [sessionToken, setSessionToken] = useState(null);

  // Check token from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem("sessionToken");
    if (token) {
      setSessionToken(token);
      toast.success("Welcome, you are logged in!", {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
      });
    }
  }, []);

  const handleGetStarted = async () => {
    console.log("Checking session...");
    const token = localStorage.getItem("sessionToken");
    if (!token) {
      console.log("No session found, redirecting to auth...");
      navigate("/auth");
      return;
    }
    try {
      const response = await fetch(`${apiUrl}/api/checkSession`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken: token }),
      });
      const data = await response.json();
      console.log("Session check response:", data);
      if (data.authenticated) {
        navigate("/get_started");
      } else {
        console.log("Invalid session, redirecting to auth...");
        localStorage.removeItem("sessionToken");
        navigate("/auth");
      }
    } catch (error) {
      console.error("Error checking session:", error);
      navigate("/auth");
    }
  };

  return (
    <div className="home-container" id="home">
      <Navbar />
      <div className="floating-strip">
        <div className="marquee-container">
          <span>
            Train your ML model using Federated learning. FedNet is a unified
            platform for seamless federated learning, enabling secure,
            decentralized training with analytics and evaluation for model
            performance.
          </span>
          <span>
            Train your ML model using Federated learning. FedNet is a unified
            platform for seamless federated learning, enabling secure,
            decentralized training with analytics and evaluation for model
            performance.
          </span>
        </div>
      </div>
      <div className="hero">
        <div className="hero-left">
          <h1>
            <span className="fed">Fed</span>
            <span className="net">Net</span>: A step towards making FL more
            efficient
          </h1>
          <p>
            FedNet is a unified platform for seamless federated learning,
            enabling secure, decentralized training with analytics and
            evaluation for model performance.
          </p>
          <button className="tutorial-btn">Take the tutorial</button>
        </div>
        <div className="hero-right">
          <div className="summit-card">
            <img src={logo} alt="FedNet Logo" className="summit-logo logo" />
            <p>A step towards making FL more efficient.</p>
            <button className="register-btn" onClick={() => navigate("/auth")}>
              Register now
            </button>
          </div>
        </div>
      </div>
      <button className="star-button" onClick={handleGetStarted}>
        Get Started
      </button>
      <Feature />
      <Notification />

      <ToastContainer />
    </div>
  );
}

export default Home;
