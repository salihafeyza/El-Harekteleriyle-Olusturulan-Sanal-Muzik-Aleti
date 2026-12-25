
from flask import Flask, render_template, send_from_directory
import os

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/models/hand_landmarker.task")
def hand_model():
    return send_from_directory(
        os.path.join(app.root_path, "models"),
        "hand_landmarker.task"
    )


if __name__ == "__main__":
    app.run(debug=True)
