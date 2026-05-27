import React from "react";
import "./Feature.css";
import {
  FaNetworkWired,
  FaShieldAlt,
  FaCogs,
  FaSyncAlt,
  FaUsers,
  FaLaptopCode,
} from "react-icons/fa";

const WhyFedNet = () => {
  return (
    <section className="why-fednet">
      <h2>
        _Why Fed<span className="feature-net">Net</span>?
      </h2>
      <p className="subtitle">
        A unified, production-ready platform for secure and scalable federated
        learning.
      </p>
      <div className="cards-container">
        <Card
          icon={<FaNetworkWired />}
          title="Federated Model Training"
          description="FedNet distributes models to clients, who train locally and send back updates, keeping raw data private."
        />
        <Card
          icon={<FaShieldAlt />}
          title="JWT-Based Secure Access"
          description="Client access is authenticated via JWT tokens, ensuring secure communication with the server."
        />
        <Card
          icon={<FaCogs />}
          title="Hybrid Communication Layer"
          description="Combines HTTP for control flow and WebSocket for real-time weight and metadata exchange."
        />
        <Card
          icon={<FaSyncAlt />}
          title="Smart Aggregation"
          description="Efficient aggregation of weights using customizable algorithms to accelerate convergence."
        />
        <Card
          icon={<FaUsers />}
          title="Scalable Client Management"
          description="Handles dynamic client registration and participation with fault tolerance and load balancing."
        />
        <Card
          icon={<FaLaptopCode />}
          title="Multi-Platform Client Support"
          description="Clients built in Python and Java can seamlessly join training via lightweight apps or SDKs."
        />
      </div>
    </section>
  );
};

const Card = ({ icon, title, description }) => {
  return (
    <div className="card">
      <div className="icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
};

export default WhyFedNet;
