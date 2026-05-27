import React, { useState } from "react";
import fedNetLogo from "../../assets/fed_net_logo.png";
import { FaWindows, FaLinux } from "react-icons/fa";
import "./FedNetDownloadPage.css";
const wsl = process.env.WSL;

const lsl = process.env.LSL;

const features = [
  "No need to install Python separately",
  "Auto-installation of required packages",
  "Seamless updates and lightweight setup",
  "Secure and authenticated training environment",
  "Cross-platform support (Windows, Linux)",
];

const FedNetDownloadPage = () => {
  const [activeFeature, setActiveFeature] = useState(null);
  const baseUrl = window.location.origin;
  const pageLink = `${baseUrl}/fednetdownload`;

  const downloads = [
    {
      os: "Windows 64-bit",
      icon: <FaWindows size={20} />,
      fileType: ".exe installer",
      link: wsl,
    },
    {
      os: "Linux 64-bit",
      icon: <FaLinux size={20} />,
      fileType: ".jar package (Java 11+)",
      link: lsl,
    },
  ];

  const toggleFeature = (index) => {
    setActiveFeature(activeFeature === index ? null : index);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(pageLink);
    alert("FedNet Download Page link copied to clipboard!");
  };

  return (
    <div className="fednet-container">
      {/* Header */}
      <header className="fednet-header">
        <div className="fednet-header-content">
          <div className="fednet-header-text">
            <h1 className="fednet-title">
              FedNet Software for Model Training Participation
            </h1>
            <p className="fednet-subtitle">
              A cross-platform, zero-config federated learning client
            </p>
          </div>
          <img src={fedNetLogo} alt="FedNet Logo" className="fednet-logo" />
        </div>
      </header>

      {/* Description & Features */}
      <main className="fednet-top-section">
        <section className="fednet-description">
          <p>
            FedNet is an innovative federated learning platform designed to
            empower organizations and researchers to collaboratively train
            cutting-edge artificial intelligence models while preserving data
            privacy and security. In today’s world, data is distributed across
            multiple sources—often siloed and restricted due to privacy
            regulations or organizational policies. FedNet solves this challenge
            by enabling decentralized model training directly on edge devices or
            local servers without the need to share raw data. This approach not
            only ensures compliance with privacy standards such as GDPR and
            HIPAA but also accelerates AI development by harnessing distributed
            computational resources efficiently.
          </p>
          <p>
            The FedNet Software Client is the cornerstone of this platform,
            designed for seamless integration and user convenience. Built in
            Java for broad compatibility, the client eliminates traditional
            barriers faced by federated learning participants—there is no
            requirement to install Python or manually manage complex
            dependencies. Instead, it automatically downloads and updates all
            necessary components, ensuring users always have the latest, most
            secure environment ready to run training jobs.
          </p>
        </section>

        <section className="fednet-features">
          <h2>Why Choose FedNet?</h2>
          <ul className="features-list">
            {features.map((feature, index) => (
              <li
                key={index}
                className={`feature-item ${
                  activeFeature === index ? "active" : ""
                }`}
                onClick={() => toggleFeature(index)}
              >
                <span className="feature-check">✔</span>
                <span className="feature-text">{feature}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {/* Download Section */}
      <section className="fednet-download-section">
        <h3>Download the Official FedNet Client</h3>

        <div className="download-platform-list">
          {downloads.map(({ os, icon, fileType, link }, idx) => (
            <div key={idx} className="download-platform-row">
              <div className="os-info">
                <div className="os-icon">{icon}</div>
                <div className="os-label">
                  <strong>FedNet Client for {os}</strong>
                  <div className="file-type">{fileType}</div>
                </div>
              </div>

              <div className="os-download-actions">
                <a className="download-button" href={link} download>
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Share Button */}
        <div className="share-section">
          <button className="share-link-button" onClick={handleShare}>
            Share Download Link
          </button>
        </div>
        {/* OS-Specific Instructions */}
        <section className="fednet-instructions-section">
          <h2>🧰 Installation Instructions</h2>

          {/* Windows Instructions */}
          <div className="installation-block windows-install">
            <h3>🔧 Windows Requirements</h3>
            <p className="warning">
              ⚠ TensorFlow requires the Microsoft Visual C++ Redistributable.
              <br />
              If it's missing, training will fail with a DLL error.
            </p>

            <h4>✅ Download VC++ Redistributable:</h4>
            <p>
              <a
                href="https://aka.ms/vs/17/release/vc_redist.x64.exe"
                target="_blank"
                rel="noopener noreferrer"
                className="vc-download-link"
              >
                📥 Download VC++ 2015–2022 (x64)
              </a>
            </p>

            <h4>🔍 How to check if it's installed:</h4>
            <ol>
              <li>
                Open Command Prompt, run:
                <pre>
                  reg query
                  "HKLM\SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64"
                </pre>
                <p>
                  If you see <strong>Installed = 1</strong>, it's already
                  present.
                </p>
              </li>
              <li>
                Or check manually in:
                <br />
                <em>Control Panel → Programs → Programs and Features</em>
                <br />
                Look for{" "}
                <strong>
                  "Microsoft Visual C++ 2015–2022 Redistributable (x64)"
                </strong>
              </li>
            </ol>
            <p>✅ That’s it — no VC++ or special runtime is needed on Linux.</p>
          </div>

          {/* Linux Instructions */}
          <div className="installation-block linux-install">
            <h3>🐧 Linux Installation</h3>
            <ol>
              <li>
                Extract the archive: <pre>tar -xzf fednet-linux.tar.gz</pre>
              </li>
              <li>
                Go into the folder: <pre>cd FedNet</pre>
              </li>
              <li>
                Run the app: <pre>./run.sh</pre>
              </li>
            </ol>
            <p>
              <strong>🧹 To uninstall:</strong> Delete the <code>FedNet/</code>{" "}
              folder and remove{" "}
              <code>~/.local/share/applications/FedNet.desktop</code> if needed.
            </p>
          </div>
        </section>

        <p className="small-text">
          Latest release • Fast and lightweight • Java-based
        </p>
      </section>

      <footer className="fednet-footer">
        © {new Date().getFullYear()} FedNet AI • All rights reserved
      </footer>
    </div>
  );
};

export default FedNetDownloadPage;
