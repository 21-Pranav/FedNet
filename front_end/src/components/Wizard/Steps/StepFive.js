// StepFive.js

import React from "react";
import { MdOutlineVpnKey, MdArrowBack } from "react-icons/md";
import axios from "axios";
import "./StepFive.css";
const apiUrl = process.env.REACT_APP_API_URL;

function StepFive({ prevStep, modelData, setModelData, nextStep }) {
  const {
    modelName,
    modelType,
    framework,
    objective,
    description,
    message,
    dataRequirement,
    datasetFormat,
    minClients,
    clientEmails,
    modelDefinition,
    dataProcessing,
  } = modelData;

  const handleFinish = async () => {
    try {
      // Retrieve the session token from localStorage
      const sessionToken = localStorage.getItem("sessionToken");

      // Build the payload using updated state keys
      const payload = {
        sessionToken, // For authentication
        modelDefinition,
        dataProcessing,
        modelName,
        modelType,
        framework,
        objective,
        description,
        message,
        dataRequirement,
        datasetFormat,
        minClients: parseInt(minClients, 10),
        clientEmails: clientEmails.join(","), // Convert array into comma-separated string
      };

      const response = await axios.post(`${apiUrl}/api/createModel`, payload);

      if (response.data.status === "success") {
        // Update the state with the returned modelId and secretKey, then move to FinalStep
        setModelData((prev) => ({
          ...prev,
          modelId: response.data.modelId,
          secretKey: response.data.secretKey,
        }));
        nextStep();
      } else {
        alert("Error creating model: " + response.data.error);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred while creating the model.");
    }
  };

  return (
    <div className="step-five-container">
      <div className="floating-strip">
        <div className="marquee-container">
          <span>
            Train your ML model using Federated Learning. FedNet is a unified
            platform for secure, decentralized model training with built-in
            analytics.
          </span>
          <span>
            Train your ML model using Federated Learning. FedNet is a unified
            platform for secure, decentralized model training with built-in
            analytics.
          </span>
        </div>
      </div>
      <h2 className="title">Summary</h2>
      <div className="summary-box">
        <p>
          <strong>Model Name:</strong> {modelName}
        </p>
        <p>
          <strong>Model Type:</strong> {modelType}
        </p>
        <p>
          <strong>Objective:</strong> {objective}
        </p>
        <p>
          <strong>Description:</strong> {description}
        </p>
        <p>
          <strong>Message for Clients:</strong> {message}
        </p>
        <p>
          <strong>Data Requirement:</strong> {dataRequirement}
        </p>
        <p>
          <strong>Dataset Format:</strong> {datasetFormat}
        </p>
        <p>
          <strong>Minimum Clients:</strong> {minClients}
        </p>
        <p>
          <strong>Client Emails:</strong> {clientEmails.join(", ")}
        </p>
      </div>

      <div className="navigation-buttons">
        <button onClick={prevStep} className="prev-btn">
          <MdArrowBack /> Previous
        </button>
        <button className="next-btn" onClick={handleFinish}>
          Generate ID & Key <MdOutlineVpnKey className="finish-icon" />
        </button>
      </div>
    </div>
  );
}

export default StepFive;
