import React from "react";
import { useLocation } from "react-router-dom";
import { Light as SyntaxHighlighter } from "react-syntax-highlighter";
import { dracula } from "react-syntax-highlighter/dist/esm/styles/hljs";
import "./DownloadModel.css";

export default function DownloadModel() {
  const location = useLocation();
  const { trainedModelUrl, modelType } = location.state || {};

  const getCodeSnippet = () => {
    if (modelType === "CNN") {
      return `
# Load the trained CNN model (.h5)
from tensorflow.keras.models import load_model

model = load_model("trained_model.h5")

# Example inference
import numpy as np
input_tensor = np.random.rand(1, 224, 224, 3)
output = model.predict(input_tensor)
print(output)
      `.trim();
    } else if (modelType === "LR") {
      return `
# Load the trained Logistic Regression model (.pkl)
import pickle

with open("trained_model.pkl", "rb") as f:
    model = pickle.load(f)

# Example usage
import numpy as np
sample = np.random.rand(1, 10)
prediction = model.predict(sample)
print(prediction)
      `.trim();
    } else {
      return "# Unsupported model type.";
    }
  };

  const handleDownload = () => {
    if (!trainedModelUrl) {
      alert("Trained model URL not available.");
      return;
    }

    const fileName =
      modelType === "cnn"
        ? "fednet_cnn_model.h5"
        : modelType === "lr"
        ? "fednet_lr_model.pkl"
        : "unknown_model";

    const link = document.createElement("a");
    link.href = trainedModelUrl;
    link.download = fileName;
    link.click();
  };

  return (
    <div className="fednet-container">
      <div className="fednet-card">
        <h3 className="fednet-title">
          <span className="fednet-title-yellow">Fed</span>
          <span className="fednet-title-gray">Net</span>
          <span className="fednet-title-sub"> Model Download</span>
        </h3>

        <p className="fednet-subtitle">Download and use your model.</p>

        <button className="fednet-download-btn" onClick={handleDownload}>
          ⬇ Download Trained Model
        </button>

        <div className="fednet-terminal">
          <div className="fednet-terminal-header">
            Load {modelType.toUpperCase()} Model
          </div>
          <SyntaxHighlighter
            language="python"
            style={dracula}
            customStyle={{
              margin: 0,
              padding: "1.2rem",
              fontSize: "0.9rem",
              borderRadius: "0 0 10px 10px",
              background: "#2d2d2d",
            }}
          >
            {getCodeSnippet()}
          </SyntaxHighlighter>
        </div>
      </div>
    </div>
  );
}
