import React, { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { MdArrowForward, MdArrowBack } from "react-icons/md";
import "./StepThree.css";

function StepThree({ nextStep, prevStep, modelData, setModelData }) {
  const { modelType } = modelData;

  // Define preprocessing codes for different models
  const preprocessingCodes = {
    CNN: `

    def train_model(dataset_path, model):
    def load_images(file_path):
        with open(file_path, 'rb') as f:
            _, num, rows, cols = struct.unpack(">IIII", f.read(16))
            images = np.frombuffer(f.read(), dtype=np.uint8).reshape(num, rows, cols, 1)
        return images / 255.0

    def load_labels(file_path):
        with open(file_path, 'rb') as f:
            _, num = struct.unpack(">II", f.read(8))
            labels = np.frombuffer(f.read(), dtype=np.uint8)
        return labels

    # Load data
    x_train = load_images(os.path.join(dataset_path, 'train-images-idx3-ubyte'))
    y_train = load_labels(os.path.join(dataset_path, 'train-labels-idx1-ubyte'))
    x_test = load_images(os.path.join(dataset_path, 't10k-images-idx3-ubyte'))
    y_test = load_labels(os.path.join(dataset_path, 't10k-labels-idx1-ubyte'))

    # IMPORTANT: One-hot encode labels for categorical_crossentropy
    num_classes = 10  # Assuming 10 classes for MNIST (digits 0-9)
    y_train_one_hot = tf.keras.utils.to_categorical(y_train, num_classes)
    y_test_one_hot = tf.keras.utils.to_categorical(y_test, num_classes)

    # Train model
    history = model.fit(x_train, y_train_one_hot, epochs=5, batch_size=32, validation_split=0.1, verbose=2)

    # Evaluate
    _, test_accuracy = model.evaluate(x_test, y_test_one_hot, verbose=0)

    return model, history, test_accuracy

# 3. Evaluate Model (on full test set)
def evaluate_model(dataset_path, model):
    def load_images(file_path):
        with open(file_path, 'rb') as f:
            _, num, rows, cols = struct.unpack(">IIII", f.read(16))
            images = np.frombuffer(f.read(), dtype=np.uint8).reshape(num, rows, cols, 1)
        return images / 255.0

    def load_labels(file_path):
        with open(file_path, 'rb') as f:
            _, num = struct.unpack(">II", f.read(8))
            labels = np.frombuffer(f.read(), dtype=np.uint8)
        return labels

    x_test = load_images(os.path.join(dataset_path, 't10k-images-idx3-ubyte'))
    y_test = load_labels(os.path.join(dataset_path, 't10k-labels-idx1-ubyte'))

    # IMPORTANT: One-hot encode labels for categorical_crossentropy
    num_classes = 10  # Assuming 10 classes for MNIST (digits 0-9)
    y_test_one_hot = tf.keras.utils.to_categorical(y_test, num_classes)

    loss, accuracy = model.evaluate(x_test, y_test_one_hot, verbose=2)
    return loss, accuracy
`,
    SVM: `from sklearn.svm import SVC
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.datasets import load_digits



# 2. Train the model
def train_model(model_def_fn, dataset_path=None):
    # Load dataset
    digits = load_digits()
    X, y = digits.data, digits.target

    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Create model
    model = model_def_fn()

    # Train model
    model.fit(X_train, y_train)

    # Predict and evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    # No training history for scikit-learn models
    return model, None, accuracy
`,

    DT: `from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.datasets import load_digits



# 2. Train the model
def train_model(model_def_fn, dataset_path=None):
    # Load dataset
    digits = load_digits()
    X, y = digits.data, digits.target

    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Create model
    model = model_def_fn()
    
    # Train model
    model.fit(X_train, y_train)

    # Predict and evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    # No training history in sklearn
    return model, None, accuracy
`,
    LR: `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.datasets import load_digits


# Train the model
def train_model(model_def_fn, dataset_path=None):
    # Load dataset
    digits = load_digits()
    X, y = digits.data, digits.target

    # Binary classification (digits 0 and 1)
    mask = (y == 0) | (y == 1)
    X, y = X[mask], y[mask]

    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Create and train model
    model = model_def_fn()
    model.fit(X_train, y_train)

    # Predict and evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    return model, None, accuracy  # No training history in sklearn


# Evaluate the model
def evaluate_model(model, dataset_path=None):
    # Load dataset
    digits = load_digits()
    X, y = digits.data, digits.target

    # Binary classification (digits 0 and 1)
    mask = (y == 0) | (y == 1)
    X, y = X[mask], y[mask]

    # Split for evaluation
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Predict and calculate accuracy
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    loss = None  # Not available for LogisticRegression in sklearn

    return accuracy, loss

`,
  };

  let defaultCode = "No Model Selected";

  switch (modelType) {
    case "CNN":
      defaultCode = preprocessingCodes.CNN;
      break;
    case "SVM":
      defaultCode = preprocessingCodes.SVM;
      break;
    case "DT":
      defaultCode = preprocessingCodes.DT;
      break;
    case "LR":
      defaultCode = preprocessingCodes.LR;
      break;
    default:
      defaultCode = preprocessingCodes.Default; // If you have a default defined
      break;
  }

  const [editorValue, setEditorValue] = useState(defaultCode);

  useEffect(() => {
    setEditorValue(defaultCode);
  }, [modelType]);

  const handlePreprocessingChange = (value) => {
    setEditorValue(value);
    setModelData((prev) => ({ ...prev, dataProcessing: value }));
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

      <h2 className="s3">Data Preprocessing and Training Code</h2>

      {/* Generalized Code Setup Instructions */}
      <div className="instructions-container">
        <h3>Code Setup Instructions</h3>
        <p>
          <strong>Data Preprocessing:</strong>
        </p>
        <p>
          The preprocessing step is essential for preparing data before
          training. It includes handling missing values, normalizing numerical
          features, encoding categorical variables, and data augmentation for
          image-based models.
        </p>
        <p>
          <strong>Training Pipeline:</strong>
        </p>
        <p>
          The training process is structured with defined batch sizes and
          epochs. The model learns patterns in the training data and evaluates
          performance using validation data. Adjust these parameters based on
          your dataset size and model complexity.
        </p>
      </div>

      <div className="editor-wrapper">
        <div className="editor-container">
          <label>Preprocessing Code (Python):</label>
          <Editor
            height="700px"
            language="python"
            theme="vs-dark"
            value={editorValue}
            onChange={handlePreprocessingChange}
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
      </div>

      <div className="navigation-buttons">
        <button className="prev-btn" onClick={prevStep}>
          <MdArrowBack />
          Previous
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

export default StepThree;
