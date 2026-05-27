import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Auth.css";
import logo from "../../assets/fed_net_logo.png";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
const apiUrl = process.env.REACT_APP_API_URL;

const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // true => register form shown
  const [isFlipped, setIsFlipped] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Flip based on query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mode = params.get("mode");
    if (mode === "login") {
      setIsFlipped(false);
    } else if (mode === "register") {
      setIsFlipped(true);
    }
  }, [location.search]);

  const toggleFlip = (e) => {
    e.preventDefault();
    setIsFlipped((prev) => !prev);
    setError("");
    setFormData({
      email: "",
      password: "",
      confirmPassword: "",
      username: "",
    });
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isFlipped && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const endpoint = isFlipped ? "register" : "login";
    const requestBody = isFlipped
      ? {
          username: formData.username,
          email: formData.email,
          password: formData.password,
        }
      : {
          email: formData.email,
          password: formData.password,
        };

    try {
      const response = await fetch(`${apiUrl}/api/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (data.status === "success") {
        if (isFlipped) {
          setError(
            "Registration successful! Please check your email to verify your account before logging in."
          );
          setIsFlipped(false);
          setFormData({
            email: "",
            password: "",
            confirmPassword: "",
            username: "",
          });
        } else {
          localStorage.setItem("sessionToken", data.sessionToken);
          navigate("/");
        }
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    setError("");
    setLoading(true);
    try {
      const decoded = jwtDecode(credentialResponse.credential);
      const response = await fetch(`${apiUrl}/api/google-auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: decoded.email,
          username: decoded.name,
        }),
      });

      const data = await response.json();
      if (data.status === "success") {
        localStorage.setItem("sessionToken", data.sessionToken);
        navigate("/");
      } else {
        setError(data.error || "Google login failed");
      }
    } catch (error) {
      console.error("Google auth error:", error);
      setError("Google login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className={`auth-container ${isFlipped ? "flipped" : ""}`}>
        {isFlipped ? (
          <div className="auth-card register">
            <img src={logo} alt="FedNet Logo" className="auth-logo" />
            <h2>Register</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="username"
                placeholder="Username"
                required
                value={formData.username}
                onChange={handleChange}
                disabled={loading}
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                required
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
              />
              <input
                type="password"
                name="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
              />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
              />
              <button className="auth-btn" type="submit" disabled={loading}>
                {loading ? "Please wait..." : "Register"}
              </button>
            </form>
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => setError("Google Sign-In failed")}
            />
            <p>
              Already have an account?{" "}
              <a href="#" onClick={toggleFlip}>
                Login
              </a>
            </p>
          </div>
        ) : (
          <div className="auth-card login">
            <img src={logo} alt="FedNet Logo" className="auth-logo" />
            <h2>Login</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
              <input
                type="email"
                name="email"
                placeholder="Email"
                required
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
              />
              <input
                type="password"
                name="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
              />
              <button className="auth-btn" type="submit" disabled={loading}>
                {loading ? "Please wait..." : "Login"}
              </button>
            </form>
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => setError("Google Sign-In failed")}
            />
            <p>
              Don&apos;t have an account?{" "}
              <a href="#" onClick={toggleFlip}>
                Register
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Auth;
