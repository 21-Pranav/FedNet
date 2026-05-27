import React from "react";
import { useNavigate } from "react-router-dom";

import "./FinalStep.css";

function FinalStep({ modelData, prevStep }) {
  const navigate = useNavigate();
  const { modelId, secretKey } = modelData;

  return (
    <div className="final-step-container">
      <div className="final-step-card">
        <h2 className="success-title">Model Created Successfully!</h2>
        <p className="success-subtitle">
          Your model has been created with the following credentials:
        </p>

        <div className="credential">
          <strong>Model ID:</strong> <span>{modelId}</span>
        </div>
        <div className="credential">
          <strong>Secret Key:</strong> <span>{secretKey}</span>
        </div>

        <p className="note-text">
          Please make sure to save these credentials for future reference.
        </p>

        <div className="final-buttons">
          <button onClick={() => navigate("/")} className="final-btn home">
            Back To Home
          </button>
          <button
            onClick={() => navigate("/fednetdownload")}
            className="final-btn share"
          >
            Share Software
          </button>
        </div>
      </div>
    </div>
  );
}

export default FinalStep;
