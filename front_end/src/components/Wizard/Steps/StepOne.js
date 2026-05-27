import React from "react";
import { MdArrowForward, MdArrowBack } from "react-icons/md";
import "./StepOne.css";

function StepOne({ nextStep, prevStep, modelData, setModelData }) {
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
  } = modelData;

  const handleInputChange = (field) => (e) => {
    setModelData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleNumberChange = (field) => (e) => {
    setModelData((prev) => ({
      ...prev,
      [field]: parseInt(e.target.value, 10) || 1,
    }));
  };

  return (
    <div className="step-three-container">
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

      <h2 className="title">Model Configuration</h2>

      <div className="input-row">
        <label>Model Name:</label>
        <input
          type="text"
          value={modelName}
          onChange={handleInputChange("modelName")}
          placeholder="Enter model name"
        />
      </div>

      <div className="input-row">
        <label>Model Type:</label>
        <select
          className="custom-select"
          value={modelType}
          onChange={handleInputChange("modelType")}
        >
          <option value="">Select Model Type</option>
          <option value="CNN">Convolutional Neural Network (CNN)</option>
          <option value="DT">Decision Tree</option>
          <option value="LR">Logistic Regression</option>
          <option value="SVM">Support Vector Machine (SVM)</option>
        </select>
      </div>

      <div className="input-row">
        <label>Framework:</label>
        <select
          className="custom-select"
          value={framework}
          onChange={handleInputChange("framework")}
        >
          <option value="">Select Framework</option>
          <option value="tsf">TensorFlow</option>
          <option value="pyt">PyTorch</option>
          <option value="skl">scikit-learn</option>
        </select>
      </div>

      <div className="input-row">
        <label>Objective:</label>
        <input
          type="text"
          value={objective}
          onChange={handleInputChange("objective")}
          placeholder="What does the model aim to achieve?"
        />
      </div>

      <div className="input-row">
        <label>Description:</label>
        <textarea
          value={description}
          onChange={handleInputChange("description")}
          placeholder="Briefly describe your model's working..."
        />
      </div>

      <div className="input-row">
        <label>Message for Clients:</label>
        <input
          type="text"
          value={message}
          onChange={handleInputChange("message")}
          placeholder="Message for participating clients (optional)"
        />
      </div>

      <div className="input-row">
        <label>Data Requirement:</label>
        <textarea
          value={dataRequirement}
          onChange={handleInputChange("dataRequirement")}
          placeholder="Specify what data you need from clients"
        />
      </div>

      <div className="input-row">
        <label>Dataset Format:</label>
        <input
          type="text"
          value={datasetFormat}
          onChange={handleInputChange("datasetFormat")}
          placeholder="e.g., CSV with columns: age, salary, label"
        />
      </div>

      <div className="input-row">
        <label>Minimum Clients:</label>
        <input
          type="number"
          min="1"
          value={minClients}
          onChange={handleNumberChange("minClients")}
          placeholder="Minimum clients to begin training"
        />
      </div>

      <div className="navigation-buttons">
        <button onClick={prevStep} className="prev-btn">
          <MdArrowBack /> Previous
        </button>
        <button className="next-btn" onClick={nextStep}>
          Next <MdArrowForward />
        </button>
      </div>
    </div>
  );
}

export default StepOne;
