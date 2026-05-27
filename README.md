# FedNet — A Federated Learning Platform

FedNet is a secure and scalable Federated Learning (FL) platform designed for decentralized machine learning model training while preserving user data privacy. The platform enables multiple distributed clients to collaboratively train machine learning models without sharing raw data with a central server.

The project integrates secure communication, encrypted model transfer, real-time client-server synchronization, and multiple federated aggregation techniques to provide a practical FL environment for research and real-world deployment.

---

<img width="1545" height="966" alt="home" src="https://github.com/user-attachments/assets/51216bba-780e-4842-b75d-c6650cb76cc2" />
<img width="1280" height="548" alt="home" src="https://github.com/user-attachments/assets/6bd27a08-3ec5-4709-839d-65899e534add" />
<img width="501" height="405" alt="model_creation" src="https://github.com/user-attachments/assets/cc9e5fb0-63e8-4a15-ab27-6b14166a0c63" />
<img width="496" height="572" alt="model_info" src="https://github.com/user-attachments/assets/0d256f65-836a-4e16-be99-804b5cb523d3" />

<img width="1920" height="1080" alt="s-c" src="https://github.com/user-attachments/assets/57390c4f-40fa-4ddb-9cb4-d5a4b55899e7" />

## Features

- Secure Federated Learning workflow
- End-to-end encrypted model transfer using Fernet encryption
- Real-time client-server communication using HTTP and Socket.IO
- Support for multiple aggregation algorithms:
  - FedAvg
  - FedProx
  - FedNova
  - ZonaFL
- React-based frontend dashboard
- Python backend with AWS integration
- Secure model upload and distribution
- Client-side local training
- Real-time model performance tracking
- Scalable architecture for distributed learning

---

## Tech Stack

### Frontend
- React.js
- React Router
- JavaScript
- HTML/CSS

### Backend
- Python
- Flask / Socket.IO
- TensorFlow / Keras
- Cryptography Library

### Cloud Services
- AWS S3
- AWS DynamoDB

### Security
- Fernet Symmetric Encryption

---

## System Architecture

FedNet follows a client-server federated learning architecture.

1. The server initializes the global model.
2. The encrypted model is distributed to clients.
3. Clients train the model locally on private datasets.
4. Updated weights are encrypted and sent back.
5. The server aggregates weights using FL algorithms.
6. The global model is updated and redistributed.

This process continues until the model converges.

---

## Workflow

### 1. Model Upload
Users upload:
- `model_definition.py`
- `data_processing.py`
- `requirements.txt`

### 2. Encryption
The server encrypts model files using Fernet encryption before transmission.

### 3. Client Training
Clients:
- Decrypt model files
- Train locally on private datasets
- Encrypt updated weights

### 4. Aggregation
The server aggregates client updates using:
- FedAvg
- FedProx
- FedNova
- ZonaFL

### 5. Performance Monitoring
Training metrics such as:
- Accuracy
- Loss
- Resource usage

are tracked through the dashboard.

---

## Project Structure

```bash
FedNet/
│
├── backend/
│   ├── server/
│   ├── aggregation/
│   ├── encryption/
│   └── training/
│
├── front_end/
│   ├── src/
│   ├── public/
│   └── components/
│
├── client/
│   ├── local_training/
│   └── preprocessing/
│
├── docs/
├── requirements.txt
└── README.md
