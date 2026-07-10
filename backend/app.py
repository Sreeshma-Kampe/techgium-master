from flask import Flask, jsonify, request
from flask_cors import CORS
from ml_engine import load_and_train_model, predict_from_input

# -------------------------------
# Flask App Initialization
# -------------------------------
app = Flask(__name__)
CORS(app)

# -------------------------------
# Train Model Once at Startup
# -------------------------------
CSV_PATH = r"C:\Users\HP\Downloads\sampled_35k_data.csv"

print("\nInitializing ML Model...\n")
load_and_train_model(CSV_PATH)
print("\nModel Ready.\n")


# -------------------------------
# Home Route
# -------------------------------
@app.route("/")
def home():
    return jsonify({"message": "Backend is running"})


# -------------------------------
# Simulation & Prediction Route
# -------------------------------
@app.route("/simulate", methods=["POST"])
def simulate():
    data = request.json

    # Build ML input using frontend metrics
    ml_input = {
        "duration": 0,
        "protocol_type": "tcp",
        "service": "http",
        "flag": "SF",
        "src_bytes": data.get("throughput", 1000),
        "dst_bytes": 500,
        "land": 0,
        "wrong_fragment": 0,
        "urgent": 0,
        "hot": 0,
        "num_failed_logins": 0,
        "logged_in": 1,
        "num_compromised": 0,
        "root_shell": 0,
        "su_attempted": 0,
        "num_root": 0,
        "num_file_creations": 0,
        "num_shells": 0,
        "num_access_files": 0,
        "num_outbound_cmds": 0,
        "is_host_login": 0,
        "is_guest_login": 0,
        "count": data.get("active_ues", 10),
        "srv_count": 10,
        "serror_rate": 0,
        "srv_serror_rate": 0,
        "rerror_rate": 0,
        "srv_rerror_rate": 0,
        "same_srv_rate": 1,
        "diff_srv_rate": 0,
        "srv_diff_host_rate": 0,
        "dst_host_count": 10,
        "dst_host_srv_count": 10,
        "dst_host_same_srv_rate": 1,
        "dst_host_diff_srv_rate": 0,
        "dst_host_same_src_port_rate": 1,
        "dst_host_srv_diff_host_rate": 0,
        "dst_host_serror_rate": data.get("packet_loss", 0),
        "dst_host_srv_serror_rate": data.get("packet_loss", 0),
        "dst_host_rerror_rate": 0,
        "dst_host_srv_rerror_rate": 0,
        "difficulty_level": 0,
        "latency_per_flow": data.get("latency", 0)
    }

    # Get ML prediction
    ml_result = predict_from_input(ml_input)

    # Extract frontend metrics
    latency = data.get("latency", 0)
    packet_loss = data.get("packet_loss", 0)
    throughput = data.get("throughput", 0)

    # Derived calculations
    network_health = 100 - (latency * 1.2) - (packet_loss * 80)
    network_health = round(max(0, network_health), 2)
    sla_compliance = round(max(0, 100 - (packet_loss * 100)), 2)

    if network_health >= 85:
        decision = "Healthy"
    elif network_health >= 70:
        decision = "Minor Optimization Required"
    elif network_health >= 50:
        decision = "At Risk – Resource Reallocation"
    else:
        decision = "Critical – Trigger Fault Recovery"

    return jsonify({
        "ml_prediction": ml_result,
        "network_health": network_health,
        "sla_compliance": sla_compliance,
        "decision": decision
    })


# -------------------------------
# Run App
# -------------------------------
if __name__ == "__main__":
    app.run(debug=False, port=5000)