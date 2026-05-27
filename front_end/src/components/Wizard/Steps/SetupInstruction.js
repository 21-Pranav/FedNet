import React from "react";
import "./SetupInstruction.css";
import logo from "../../../assets/fed_net_logo.png"; // Update path if needed

function SetupInstructions({ nextStep }) {
  const handleNext = () => {
    if (nextStep) {
      nextStep();
    }
  };

  return (
    <div className="setup-instructions-container">
      <img src={logo} alt="FedNet Logo" className="setup-logo" />
      <h2 className="setup-title">Federated Learning Setup Instructions</h2>
      <p className="setup-subtitle">
        Follow these steps to configure your Federated Learning environment.
      </p>

      <ol className="setup-steps">
        <li>
          <strong>Provide Model Information:</strong> Enter details such as the
          model type, aim, and description.
        </li>
        <li>
          <strong>Create Model:</strong> Define and build your model
          architecture (e.g., CNN, Decision Tree).
        </li>
        <li>
          <strong>Set Up Data Processing & Training:</strong> Configure
          preprocessing (augmentation, normalization) and training parameters
          (epochs, batch size).
        </li>
        <li>
          <strong>Specify Client Details:</strong> Mention the minimum number of
          clients and client emails for distributed training.
        </li>
        <li>
          <strong>Generate Model ID & Secret Key:</strong> Obtain unique
          identifiers of your model and secrue key for the client to participate
          in the training.
        </li>
      </ol>

      {/* NEXT Button */}
      <button className="next-btn str" onClick={handleNext}>
        Start
      </button>
    </div>
  );
}

export default SetupInstructions;
