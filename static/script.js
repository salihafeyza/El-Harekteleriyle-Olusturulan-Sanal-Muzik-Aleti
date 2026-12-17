
let cameraStream = null;
let detectionInterval = null;

async function startCamera() {

    try {

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480
            }
        });

        const video = document.getElementById("camera");

        video.srcObject = cameraStream;

        await video.play();

        const canvas = document.getElementById("canvas");

        canvas.width = 640;
        canvas.height = 480;

        detectionInterval = setInterval(detectHands, 150);

    } catch (error) {

        alert("Kamera açılamadı: " + error.message);

    }
}


async function detectHands() {

     console.log("El algılama fonksiyonu çalışıyor.");

    const video = document.getElementById("camera");

    if (video.readyState < 2) return;

    const tempCanvas = document.createElement("canvas");

    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;

    const ctx = tempCanvas.getContext("2d");

    ctx.drawImage(video, 0, 0);

    const image = tempCanvas.toDataURL("image/jpeg", 0.7);

    try {

        const response = await fetch("/detect", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ image: image })
        });

        const data = await response.json();

        drawLandmarks(data.landmarks);

    } catch (error) {

        console.log("El algılama hatası:", error);

    }

}


function drawLandmarks(hands) {

    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const status = document.getElementById("hand-status");

    if (hands.length === 0) {
        status.innerText = "El algılanmadı";
        return;
    }

    status.innerText = hands.length + " el algılandı!";

    const connections = [
        [0,1], [1,2], [2,3], [3,4],
        [0,5], [5,6], [6,7], [7,8],
        [5,9], [9,10], [10,11], [11,12],
        [9,13], [13,14], [14,15], [15,16],
        [13,17], [17,18], [18,19], [19,20],
        [0,17]
    ];

    hands.forEach(landmarks => {

        ctx.strokeStyle = "#a78bfa";
        ctx.lineWidth = 3;

        connections.forEach(([start, end]) => {

            ctx.beginPath();

            ctx.moveTo(
                landmarks[start].x * canvas.width,
                landmarks[start].y * canvas.height
            );

            ctx.lineTo(
                landmarks[end].x * canvas.width,
                landmarks[end].y * canvas.height
            );

            ctx.stroke();

        });

        landmarks.forEach(point => {

            ctx.beginPath();

            ctx.arc(
                point.x * canvas.width,
                point.y * canvas.height,
                5,
                0,
                2 * Math.PI
            );

            ctx.fillStyle = "#ffffff";
            ctx.fill();

        });

    });

}



function stopCamera() {

    if (detectionInterval) {

        clearInterval(detectionInterval);

        detectionInterval = null;

    }

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => track.stop());

        cameraStream = null;

    }

    document.getElementById("camera").srcObject = null;

    const canvas = document.getElementById("canvas");

    canvas.getContext("2d").clearRect(
        0, 0, canvas.width, canvas.height
    );

    document.getElementById("hand-status").innerText = "Kamera kapalı";

}
