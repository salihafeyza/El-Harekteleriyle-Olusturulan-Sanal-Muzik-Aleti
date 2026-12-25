from flask import Flask, render_template, request, jsonify
import cv2
import mediapipe as mp
import numpy as np
import base64
from flask import send_from_directory
import os


app = Flask(__name__)   #web app i olusturuyor

#mediapipe ile el algılicaz
BaseOptions =mp.tasks.BaseOptions
HandLandmarker = mp.tasks.vision.HandLandmarker
HandLandmarkerOptions = mp.tasks.vision.HandLandmarkerOptions
VisionsRunningMode = mp.tasks.vision.RunningMode


options = HandLandmarkerOptions(
    base_options=BaseOptions(model_asset_path="models/hand_landmarker.task"),
    running_mode=VisionsRunningMode.IMAGE,
    num_hands=2
)

detector = HandLandmarker.create_from_options(options)


@app.route("/")  #ana sayfamızın adresi
def home():     #ana sayfa acıldıgında calısıyor
    return render_template("index.html")  #html dosyasını ekrana getiriyor

@app.route("/models/hand_landmarker.task")
def hand_model():

    return send_from_directory(
        os.path.join(app.root_path, "models"),
        "hand_landmarker.task"
    )

@app.route("/detect", methods=["POST"])
def detect():

    data = request.json["image"]

    image_data = base64.b64decode(data.split(",")[1])

    image_array = np.frombuffer(image_data, np.uint8)

    frame = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    mp_image = mp.Image(
        image_format=mp.ImageFormat.SRGB,
        data=rgb_frame
    )

    result = detector.detect(mp_image)

    landmarks = []

    if result.hand_landmarks:

        for hand in result.hand_landmarks:

            hand_points = []

            for point in hand:

                hand_points.append({
                    "x": point.x,
                    "y": point.y
                })

            landmarks.append(hand_points)

    return jsonify({
        "landmarks": landmarks
    })

                 
if __name__ == "__main__":
    app.run(debug=True)   #sunucuyu baslatıyor