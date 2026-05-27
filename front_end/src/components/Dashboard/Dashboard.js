import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import fedNetLogo from "../../assets/fed_net_logo.png"; // Adjust path as needed
const apiUrl = process.env.REACT_APP_API_URL;

function Dashboard() {
  const [user, setUser] = useState({ username: "", email: "" });
  const [models, setModels] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("sessionToken");
    if (!token) {
      navigate("/auth");
      return;
    }

    // Fetch user details and models
    fetch(`${apiUrl}/api/getUserModels`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionToken: token }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          console.error("Error:", data.error);
        } else {
          setUser({ username: data.user.username, email: data.user.email });
          setModels(data.models);
        }
      })
      .catch((err) => console.error("Error fetching models:", err));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("sessionToken");
    localStorage.removeItem("username");
    navigate("/auth");
  };

  const viewDetails = (model) => {
    // Navigate to ModelDetails component, passing the model data in state.
    navigate(`/model-details/${model.modelId}`, { state: { model } });
  };

  return (
    <div className="dashboard-container">
      <div className="floating-strip d">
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

      {/* Top Section: Logo, User Info on left and Logout button on right */}
      <div className="dashboard-top">
        <div className="dashboard-left">
          <div className="dashboard-logo">
            <img src={fedNetLogo} alt="FedNet Logo" />
          </div>
          <div className="dashboard-user">
            <h3>{user.username}</h3>
            <p>{user.email}</p>
          </div>
        </div>
        <div className="dashboard-right">
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content: Minimal Model List */}
      <div className="dashboard-content">
        <h2>Your Uploaded Models</h2>
        {models.length === 0 ? (
          <p>No models uploaded yet.</p>
        ) : (
          <div className="models-grid">
            {models.map((model) => (
              <div
                key={model.modelId}
                className="model-card"
                onClick={() => viewDetails(model)}
                style={{ cursor: "pointer" }}
              >
                <h3>{model.modelName}</h3>
                <p>{model.objective}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
