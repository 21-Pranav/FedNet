// StepFour.js

import React from "react";
import { FaTimes } from "react-icons/fa";
import { MdArrowForward, MdArrowBack } from "react-icons/md";
import "./StepFour.css";

function StepFour({ nextStep, prevStep, modelData, setModelData }) {
  const { minClients, clientEmails } = modelData;
  const [tempEmail, setTempEmail] = React.useState("");

  const handleAddEmail = () => {
    const trimmed = tempEmail.trim();
    if (trimmed && !clientEmails.includes(trimmed)) {
      setModelData((prev) => ({
        ...prev,
        clientEmails: [...prev.clientEmails, trimmed],
      }));
    }
    setTempEmail("");
  };

  const handleRemoveEmail = (emailToRemove) => {
    setModelData((prev) => ({
      ...prev,
      clientEmails: prev.clientEmails.filter((em) => em !== emailToRemove),
    }));
  };

  const handleNext = () => {
    nextStep();
  };

  return (
    <div className="step-four-container">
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
      <h2 className="title">Client Information</h2>

      <div className="input-row">
        <label>Minimum no. of clients for training:</label>
        <input
          type="number"
          value={minClients}
          onChange={(e) =>
            setModelData((prev) => ({ ...prev, minClients: e.target.value }))
          }
          placeholder="Enter minimum number of clients"
          min="1"
        />
      </div>

      <div className="input-row">
        <label>Client Emails: </label>
        <p>
          (Email containing the model ID, key, and information regarding
          participation will be sent to the mentioned clients)
        </p>
        <div className="email-input-container">
          <input
            type="email"
            value={tempEmail}
            onChange={(e) => setTempEmail(e.target.value)}
            placeholder="Enter client email and press Enter"
            onKeyDown={(e) => e.key === "Enter" && handleAddEmail()}
          />
          <button className="add-btn" onClick={handleAddEmail}>
            Add
          </button>
        </div>
      </div>

      <div className="email-tags">
        {clientEmails.map((email, index) => (
          <div key={index} className="email-tag">
            {email}{" "}
            <FaTimes
              className="remove-icon"
              onClick={() => handleRemoveEmail(email)}
            />
          </div>
        ))}
      </div>

      <div className="navigation-buttons">
        <button className="prev-btn" onClick={prevStep}>
          <MdArrowBack />
          Previous
        </button>
        <button className="next-btn" onClick={handleNext}>
          Next
          <MdArrowForward />
        </button>
      </div>
    </div>
  );
}

export default StepFour;
