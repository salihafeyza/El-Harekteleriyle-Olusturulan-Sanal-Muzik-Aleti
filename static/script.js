
let cameraStream = null;
let detectionInterval = null;
let isDetectionInterval = null;
let isDetecting = false;
let handLandmarker = null;
let cameraRunning = false;
let audioContext = null;
let oscillator = null;
let gainNode = null;
let aktifNota = null;
let muzikCalıyor = false;

async function initializeHandLandmarker() {

    const vision = await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14"
    );

    const fileset = await vision.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    handLandmarker = await vision.HandLandmarker.createFromOptions(
        fileset,
        {
            baseOptions: {
                modelAssetPath: "/models/hand_landmarker.task",
                delegate: "GPU"
            },
            runningMode: "VIDEO",
            numHands: 2
        }
    );

    console.log("MediaPipe hazır!");
}

async function startCamera() {

    try {

        if (!handLandmarker) {
            alert("El algılama modeli henüz hazır değil!");
            return;
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480
            }
        });

        const video = document.getElementById("camera");

        video.srcObject = cameraStream;

        await video.play();
        cameraRunning = true;

        const canvas = document.getElementById("canvas");

        canvas.width = 640;
        canvas.height = 480;

        detectHandsRealtime();

    } catch (error) {

        alert("Kamera açılamadı: " + error.message);

    }
}
window.startCamera = startCamera;

async function detectHands() {

    if (isDetecting) return;

    isDetecting = true;

    

    const video = document.getElementById("camera");

    if (video.readyState < 2) return;

    const tempCanvas = document.createElement("canvas");

    tempCanvas.width = 320;
    tempCanvas.height = 240;

    const ctx = tempCanvas.getContext("2d");

    ctx.drawImage(video, 0, 0, 320, 240);

    const image = tempCanvas.toDataURL("image/jpeg", 0.5);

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

    } finally {
        
        isDetecting = false;
    }

}

function mesafe(nokta1, nokta2) {

    const dx = nokta1.x - nokta2.x;
    const dy = nokta1.y - nokta2.y;

    return Math.sqrt(dx * dx + dy * dy);
}


function parmaklarAcikMi(landmarks) {

    const bilek = landmarks[0];
    const basparmakSerceMesafesi =
    mesafe(landmarks[4], landmarks[17]);
    const okIsareti =
    mesafe(landmarks[4], landmarks[8]) < 0.07;

    return {

        ok: mesafe(landmarks[4], landmarks[8]) < 0.07,

        basparmak:
            mesafe(landmarks[4], landmarks[5]) >
            mesafe(landmarks[3], landmarks[5]) * 1.1 && basparmakSerceMesafesi > 0.10,

        isaret:
            mesafe(landmarks[8], bilek) >
            mesafe(landmarks[6], bilek) * 1.1,

        orta:
            mesafe(landmarks[12], bilek) >
            mesafe(landmarks[10], bilek) * 1.1,

        yuzuk:
            mesafe(landmarks[16], bilek) >
            mesafe(landmarks[14], bilek) * 1.1,

        serce:
            mesafe(landmarks[20], bilek) >
            mesafe(landmarks[18], bilek) * 1.1

    };

}
function hareketiBul(p) {

    if (p.ok && p.orta && p.yuzuk && p.serce) {
    return "SI";
    }


    if (
        p.isaret &&
        p.orta &&
        !p.yuzuk &&
        !p.serce
    ) {
        return "DO";
    }

    if (
        p.basparmak &&
        !p.isaret &&
        !p.orta &&
        !p.yuzuk &&
        !p.serce
    ) {
        return "RE";
    }

    if (
        p.basparmak &&
        p.isaret &&
        p.orta &&
        p.yuzuk &&
        p.serce
    ) {
        return "MI";
    }

    if (
        !p.basparmak &&
        !p.isaret &&
        !p.orta &&
        !p.yuzuk &&
        !p.serce
    ) {
        return "FA";
    }

    if (
        !p.basparmak &&
        p.isaret &&
        !p.orta &&
        !p.yuzuk &&
        p.serce
    ) {
        return "SOL";
    }

    if (
        !p.basparmak &&
        p.isaret &&
        !p.orta &&
        !p.yuzuk &&
        !p.serce
    ) {
        return "LA";
    }

    return null;
}



function notaCal(nota) {

    const notalar = {
        DO: 261.63,
        RE: 293.66,
        MI: 329.63,
        FA: 349.23,
        SOL: 392.00,
        LA: 440.00,
        SI: 493.88
    };

    if (!muzikCalıyor || !notalar[nota]) return;

    if (!audioContext) {
        audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    if (aktifNota === nota && oscillator) return;

    if (!oscillator) {

        oscillator = audioContext.createOscillator();
        gainNode = audioContext.createGain();

        const soundType = document.getElementById("sound-type").value;
        oscillator.type = soundType;

        oscillator.frequency.value = notalar[nota];

        const volume = document.getElementById("volume").value / 100;

        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(
            volume,
            audioContext.currentTime + 0.08
        );

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start();

    } else {

        oscillator.frequency.cancelScheduledValues(audioContext.currentTime);

        oscillator.frequency.setTargetAtTime(
            notalar[nota],
            audioContext.currentTime,
            0.06
        );
    }

    aktifNota = nota;

    document.querySelectorAll(".note").forEach(kart => {
        kart.classList.remove("active");
    });

    const aktifKart = document.getElementById("note-" + nota);

    if (aktifKart) {
        aktifKart.classList.add("active");
    }

    console.log("Çalınıyor:", nota);
}




function notaDurdur() {

    if (oscillator && audioContext) {

        const eskiOscillator = oscillator;
        const eskiGain = gainNode;

        eskiGain.gain.cancelScheduledValues(audioContext.currentTime);

        eskiGain.gain.setTargetAtTime(
            0,
            audioContext.currentTime,
            0.04
        );

        eskiOscillator.stop(audioContext.currentTime + 0.2);

        oscillator = null;
        gainNode = null;
    }

    aktifNota = null;

    document.querySelectorAll(".note").forEach(kart => {
        kart.classList.remove("active");
    });
}


function muzikBaslat() {

    muzikCalıyor = true;

    document.getElementById("wave-container").classList.add("playing");
    document.getElementById("visualizer-status").innerText = "MUSIC PLAYING";

    console.log("Müzik başladı!");
}

function muzikDurdur() {

    muzikCalıyor = false;
    notaDurdur();

    document.getElementById("wave-container").classList.remove("playing");
    document.getElementById("visualizer-status").innerText = "MUSIC PAUSED";

    console.log("Müzik durduruldu!");
}

function drawLandmarks(hands) {

    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const status = document.getElementById("hand-status");

    if (hands.length === 0) {

    status.innerText = "El algılanmadı";

    ctx.clearRect(0, 0, canvas.width, canvas.height);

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

        const parmaklar = parmaklarAcikMi(landmarks);

        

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


function detectHandsRealtime() {

    if (!cameraRunning || !handLandmarker) return;

    const video = document.getElementById("camera");

    if (video.readyState < 2) {
        requestAnimationFrame(detectHandsRealtime);
        return;
    }

    const result = handLandmarker.detectForVideo(
        video,
        performance.now()
    );

    drawLandmarks(result.landmarks);

    let sagElVar = false;
    let solElVar = false;

    for (let i = 0; i < result.landmarks.length; i++) {

        const landmarks = result.landmarks[i];
        const parmaklar = parmaklarAcikMi(landmarks);
        const elTarafi = result.handednesses[i][0].categoryName;

        if (elTarafi === "Right") {

            sagElVar = true;

            const parmaklarKapaliAcik = [
                parmaklar.basparmak,
                parmaklar.isaret,
                parmaklar.orta,
                parmaklar.yuzuk,
                parmaklar.serce
            ];

            const avucAcik = parmaklarKapaliAcik.every(Boolean);
            const yumruk = parmaklarKapaliAcik.every(x => !x);

            if (avucAcik && !muzikCalıyor) {
                muzikBaslat();
            }

            if (yumruk && muzikCalıyor) {
                muzikDurdur();
            }

        } else if (elTarafi === "Left") {

            solElVar = true;

            const nota = hareketiBul(parmaklar);

            if (nota && muzikCalıyor) {
                notaCal(nota);
            } else if (!nota) {
                notaDurdur();
            }
        }
    }

    if (!sagElVar || !solElVar) {
        notaDurdur();
    }

    requestAnimationFrame(detectHandsRealtime);
}




function stopCamera() {

    muzikDurdur();

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => track.stop());

        cameraStream = null;
        cameraRunning = false;

    }

    const video = document.getElementById("camera");

    video.srcObject = null;

    const canvas = document.getElementById("canvas");

    canvas.getContext("2d").clearRect(
        0, 0, canvas.width, canvas.height
    );

    document.getElementById("hand-status").innerText = "Kamera kapalı";

}
window.stopCamera = stopCamera;

window.addEventListener("load", async () => {

    try {

        await initializeHandLandmarker();

    } catch (error) {

        console.error("MediaPipe başlatılamadı:", error);

    }

});

const volumeSlider = document.getElementById("volume");
const volumeValue = document.getElementById("volume-value");

volumeSlider.addEventListener("input", function() {
    volumeValue.innerText = "%" + this.value;

    if (gainNode && audioContext) {
        gainNode.gain.setTargetAtTime(
            this.value / 100,
            audioContext.currentTime,
            0.05
        );
    }
});