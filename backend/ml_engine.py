import pandas as pd
import numpy as np
from sklearn.metrics import classification_report, accuracy_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder


# Global variables (model and encoders)
model = None
le_protocol = None
le_service = None
le_flag = None


def load_and_train_model(csv_path):
    global model, le_protocol, le_service, le_flag

    # Load dataset
    df = pd.read_csv(csv_path)

    # Remove rare classes (<5 samples)
    label_counts = df["label"].value_counts()
    valid_labels = label_counts[label_counts >= 5].index
    df = df[df["label"].isin(valid_labels)]

    # Separate features and target
    X = df.drop(columns=["label"])
    y = df["label"]

    # Encode categorical columns
    le_protocol = LabelEncoder()
    le_service = LabelEncoder()
    le_flag = LabelEncoder()

    X["protocol_type"] = le_protocol.fit_transform(X["protocol_type"])
    X["service"] = le_service.fit_transform(X["service"])
    X["flag"] = le_flag.fit_transform(X["flag"])

    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y,
        test_size=0.2,
        stratify=y,
        random_state=42
    )

    # Train model
    model = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    n_jobs=-1,
    class_weight='balanced'
)

    model.fit(X_train, y_train)
    from sklearn.metrics import classification_report, accuracy_score

    y_pred = model.predict(X_test)

    accuracy = accuracy_score(y_test, y_pred)
    print(f"\nModel Accuracy: {accuracy:.4f}")

    print("\nClassification Report:\n")
    # print(classification_report(y_test, y_pred))
    print(classification_report(y_test, y_pred, zero_division=0))

    print("\nFeature Importance:\n")
    for feature, importance in zip(X.columns, model.feature_importances_):
        print(f"{feature}: {importance:.4f}")

        # 🔥 ADD CONFUSION MATRIX HERE
    from sklearn.metrics import confusion_matrix
    import matplotlib.pyplot as plt

    cm = confusion_matrix(y_test, y_pred)

    print("\nConfusion Matrix:\n")
    print(cm)

    # Optional: visualize (only if you want)
    plt.figure(figsize=(10,6))
    plt.imshow(cm, cmap='Blues')
    plt.title("Confusion Matrix")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.colorbar()
    plt.show()

    import seaborn as sns

    plt.figure(figsize=(10,6))
    sns.heatmap(cm, annot=False, cmap="Blues")
    plt.title("Confusion Matrix")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.show()

    return "Model trained successfully"


def simulate_network():
    global model

    if model is None:
        return {"error": "Model not trained yet"}

    return {"message": "Simulation placeholder"}



def predict_from_input(input_data):
    global model, le_protocol, le_service, le_flag

    if model is None:
        return {"error": "Model not trained yet"}

    # Convert input dictionary to DataFrame
    df_input = pd.DataFrame([input_data])

    # Ensure all training columns exist
    for col in model.feature_names_in_:
        if col not in df_input.columns:
            df_input[col] = 0

    # Reorder columns to match training
    df_input = df_input[model.feature_names_in_]

    # Encode categorical columns
    df_input["protocol_type"] = le_protocol.transform(df_input["protocol_type"])
    df_input["service"] = le_service.transform(df_input["service"])
    df_input["flag"] = le_flag.transform(df_input["flag"])

    # Predict class
    prediction = model.predict(df_input)[0]

    # Predict probabilities
    probabilities = model.predict_proba(df_input)[0]
    max_confidence = np.max(probabilities) * 100

    # 🔥 NEW: Map to telecom network state
    attack_to_network_map = {
        "normal": "healthy",
        "neptune": "congestion",
        "smurf": "traffic_surge",
        "back": "service_disruption",
        "teardrop": "packet_issue",
        "buffer_overflow": "system_anomaly"
    }

    network_state = attack_to_network_map.get(prediction, "unknown")

    # Optional severity mapping
    severity_map = {
        "healthy": "low",
        "congestion": "medium",
        "traffic_surge": "medium",
        "service_disruption": "high",
        "packet_issue": "high",
        "system_anomaly": "critical"
    }

    return {
        "network_state": network_state,
        "severity": severity_map.get(network_state, "unknown"),
        "raw_prediction": prediction,
        "ai_confidence": round(max_confidence, 2)
    }
