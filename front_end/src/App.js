import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import Home from "./components/Home/Home";
import Auth from "./components/Authentication/Auth";
import Dashboard from "./components/Dashboard/Dashboard";
import ModelDetails from "./components/ModelDetails/ModelDetails";
import FedNetDownloadPage from "./components/FedNetDownloadPage/FedNetDownloadPage";
import Wizard from "./components/Wizard/Wizard";

import "./App.css";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import DownloadModel from "./components/Download_model/DownloadModel";

function App() {
  return (
    <GoogleOAuthProvider clientId="346587192409-92oraniipq8eoj1vcutjkuhgq0a3g5qi.apps.googleusercontent.com">
      <Router>
        <div className="app-container">
          <Navbar />
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/get_started" element={<Wizard />} />
              <Route path="/fednetdownload" element={<FedNetDownloadPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/downloadModel" element={<DownloadModel />} />

              <Route
                path="/model-details/:modelId"
                element={<ModelDetails />}
              />
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;
