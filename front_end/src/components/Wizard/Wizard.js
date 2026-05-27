// Wizard.js

import React, { useState } from "react";
import axios from "axios";

import StepOne from "./Steps/StepOne";
import StepTwo from "./Steps/StepTwo";
import StepThree from "./Steps/StepThree";
import StepFour from "./Steps/StepFour";
import StepFive from "./Steps/StepFive";
import FinalStep from "./Steps/FinalStep"; // New final step
import SetupInstructions from "./Steps/SetupInstruction";
import "./Wizard.css";
import fedNetLogo from "../../assets/fed_net_logo.png";
const apiUrl = process.env.REACT_APP_API_URL;

function Wizard() {
  // Start at step 0 for Setup Instructions
  const [currentStep, setCurrentStep] = useState(0);

  // Centralized state for all model info
  const [modelData, setModelData] = useState({
    // Updated keys to match new field requirements
    modelName: "",
    modelType: "",
    framework: "",
    objective: "",
    description: "",
    message: "",
    dataRequirement: "",
    datasetFormat: "",
    minClients: 1, // default to 1 client
    // Additional keys, if needed, for further steps:
    modelDefinition: "",
    dataProcessing: "",
    clientEmails: [],
    // To store returned modelId/secretKey from backend
    modelId: "",
    secretKey: "",
  });

  const nextStep = () => setCurrentStep((prev) => prev + 1);
  const prevStep = () => setCurrentStep((prev) => prev - 1);

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <SetupInstructions nextStep={nextStep} />;
      case 1:
        return (
          <StepOne
            modelData={modelData}
            setModelData={setModelData}
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );
      case 2:
        return (
          <StepTwo
            modelData={modelData}
            setModelData={setModelData}
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );
      case 3:
        return (
          <StepThree
            modelData={modelData}
            setModelData={setModelData}
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );
      case 4:
        return (
          <StepFour
            modelData={modelData}
            setModelData={setModelData}
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );
      case 5:
        return (
          <StepFive
            modelData={modelData}
            setModelData={setModelData}
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );
      case 6:
        return <FinalStep modelData={modelData} prevStep={prevStep} />;
      default:
        return <SetupInstructions nextStep={nextStep} />;
    }
  };

  return (
    <div className="wizard-container">
      <div className="wizard-header">
        <img src={fedNetLogo} alt="FedNet Logo" className="wizard-logo" />
        <h1>Federated Learning Setup</h1>
      </div>

      {currentStep !== 0 && (
        <div className="steps-indicator">
          <div
            className={`step-circle ${currentStep >= 1 ? "active-step" : ""}`}
          >
            1
          </div>
          <div className="step-line"></div>

          <div
            className={`step-circle ${currentStep >= 2 ? "active-step" : ""}`}
          >
            2
          </div>
          <div className="step-line"></div>

          <div
            className={`step-circle ${currentStep >= 3 ? "active-step" : ""}`}
          >
            3
          </div>
          <div className="step-line"></div>

          <div
            className={`step-circle ${currentStep >= 4 ? "active-step" : ""}`}
          >
            4
          </div>
          <div className="step-line"></div>

          <div
            className={`step-circle ${currentStep >= 5 ? "active-step" : ""}`}
          >
            5
          </div>
          <div className="step-line"></div>

          <div
            className={`step-circle ${currentStep >= 6 ? "active-step" : ""}`}
          >
            6
          </div>
        </div>
      )}

      <div>{renderStep()}</div>
    </div>
  );
}

export default Wizard;
