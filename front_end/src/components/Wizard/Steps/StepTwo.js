import React, { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import "./StepTwo.css";
import { MdArrowForward, MdArrowBack } from "react-icons/md";

function StepTwo({ nextStep, prevStep, modelData, setModelData }) {
  const { modelType } = modelData;

  const defaultCode = `# Write your imports here
   
def input_model():
    
    # Create your model here (Refer to example code)

    return model
  
  `;

  // Define model codes
  const modelCodes = {
    CNN: `# CNN Model Definition
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout

def input_model():
    model = Sequential()
    
    model.add(Conv2D(32, (3, 3), activation='relu', input_shape=(64, 64, 3)))
    model.add(MaxPooling2D(pool_size=(2, 2)))

    model.add(Conv2D(64, (3, 3), activation='relu'))
    model.add(MaxPooling2D(pool_size=(2, 2)))

    model.add(Conv2D(128, (3, 3), activation='relu'))
    model.add(MaxPooling2D(pool_size=(2, 2)))

    model.add(Flatten())

    model.add(Dense(128, activation='relu'))
    model.add(Dropout(0.5))

    model.add(Dense(4, activation='softmax'))

    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])

    return model`,

    SVM: `# SVM Model Definition
from sklearn.svm import SVC

def input_model():
    
    model = SVC(kernel='rbf', C=1.0, gamma='scale')

    return model`,

    LR: `# Logistic Regression Model Definition
from sklearn.linear_model import LogisticRegression

def input_model():
    
    model = LogisticRegression(C=1.0, max_iter=1000)

    return model`,

    DT: `
# Decision Tree Model Definition
from sklearn.tree import DecisionTreeClassifier

def input_model():
    model = DecisionTreeClassifier(criterion='gini', max_depth=None)

    return model`,
  };

  const exCode =
    modelCodes[modelType] || "# Select a model type to generate code...";
  const [editorValue, setEditorValue] = useState(defaultCode);

  useEffect(() => {
    setEditorValue(defaultCode);
  }, [modelType]);

  const handleModelChange = (value) => {
    setEditorValue(value);
    setModelData((prev) => ({ ...prev, modelDefinition: value }));
  };

  return (
    <div className="step-container">
      <div className="floating-strip">
        <div className="marquee-container">
          <span>
            Train your ML model using Federated learning. FedNet is a unified
            platform for seamless federated learning, enabling secure,
            decentralized training with analytics and evaluation for model
            performance.
          </span>
          <span>
            Train your ML model using Federated learning. FedNet is a unified
            platform for seamless federated learning, enabling secure,
            decentralized training with analytics and evaluation for model
            performance.
          </span>
        </div>
      </div>
      <h2>Create Your ML Model Here!</h2>

      <div className="editor-wrapper">
        <div className="editor-container">
          <label>Model Definition (Python):</label>
          <Editor
            height="300px"
            language="python"
            theme="vs-dark"
            value={editorValue}
            onChange={handleModelChange}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              wordWrap: "on",
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>

        {/* Example Section */}
        <div className="example-container">
          <label>Example:</label>
          <pre className="example-code">{exCode}</pre>
        </div>
      </div>

      <div className="navigation-buttons">
        <button onClick={prevStep} className="prev-btn">
          <MdArrowBack /> Previous
        </button>
        <button
          className="next-btn"
          onClick={nextStep}
          disabled={!editorValue.trim()}
        >
          Next
          <MdArrowForward />
        </button>
      </div>
    </div>
  );
}

export default StepTwo;
