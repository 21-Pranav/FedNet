import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "./ModelDetails.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const apiUrl = process.env.REACT_APP_API_URL;

function ModelDetails() {
  const { modelId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [model, setModel] = useState(null);
  const [clients, setClients] = useState([]);

  useEffect(() => {
    if (location.state && location.state.model) {
      setModel(location.state.model);
    }

    fetch(`${apiUrl}/api/getClientsForModel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ modelId }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.clients) {
          setClients(data.clients);
        }
      })
      .catch((err) => console.error("Error fetching clients:", err));
  }, [location.state, modelId]);

  const handleBack = () => {
    navigate(-1);
  };

  if (!model) return <p>Loading model details...</p>;

  const isModelTrained = model.status === true;

  return (
    <div className="model-details-container">
      <div className="floating-strip">
        <div className="marquee-container">
          <span>
            Train your ML model using Federated Learning. FedNet is a unified
            platform for secure, decentralized training with analytics and
            performance evaluation.
          </span>
          <span>
            Train your ML model using Federated Learning. FedNet is a unified
            platform for secure, decentralized training with analytics and
            performance evaluation.
          </span>
        </div>
      </div>

      <div className="model-details-header">
        <div className="header-center">
          <h2 id="model-name">{model.modelName}</h2>
          <p id="model-id">
            <strong>Model ID:</strong> {model.modelId}
          </p>
        </div>
      </div>

      <div className="details-layout">
        <div className="left-panel">
          <div className="card">
            <strong>Status:</strong>{" "}
            {isModelTrained ? "✅ Trained" : "❌ Not Trained"}
          </div>
          <div className="card">
            <strong>Objective:</strong> {model.objective}
          </div>
          <div className="card">
            <strong>Min Clients:</strong> {model.minClients}
          </div>
          <div className="download-buttons">
            <a
              href={model.modelDefinitionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="download-btn"
            >
              Download Model Definition
            </a>
            <a
              href={model.dataProcessingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="download-btn"
            >
              Download Data Processing File
            </a>
          </div>
        </div>

        <div className="middle-panel">
          <div className="card card-d">
            <strong>Description:</strong> {model.description}
          </div>

          <div className="card client-table-card">
            <strong>Participated Clients</strong>
            {clients.length === 0 ? (
              <p>No clients registered yet.</p>
            ) : (
              <table className="client-table">
                <thead>
                  <tr>
                    <th>Client Name</th>
                    <th>Client Email</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.clientId}>
                      <td>{client.clientName}</td>
                      <td>{client.clientEmail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {isModelTrained ? (
        <button
          className="download-trained-btn"
          onClick={() =>
            navigate("/downloadModel", {
              state: {
                trainedModelUrl: model.trainedModelUrl,
                modelType: model.modelType, // Optional: If you want to pass model type (cnn, lr, etc.)
              },
            })
          }
        >
          Get Trained Model
        </button>
      ) : (
        <button
          className="download-trained-btn disabled"
          disabled
          title="Model is not yet trained"
        >
          Get Trained Model
        </button>
      )}

      <div className="bottom-graph-section">
        <div className="graph-card">
          <strong>Round 1 Accuracy Graph</strong>
          {clients.length === 0 ? (
            <div className="graph-placeholder">No client data available.</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={clients}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="clientName" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="accuracy"
                  fill="#82ca9d"
                  name="Round 1 Accuracy (%)"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="graph-card">
          <strong>Evaluation Accuracy Graph</strong>
          {clients.length === 0 ? (
            <div className="graph-placeholder">No client data available.</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={clients}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="clientName" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="ev"
                  fill="#8884d8"
                  name="Evaluation Accuracy (%)"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModelDetails;
