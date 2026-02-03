// ==============================
// admin_voter_register.js
// Fixed: Mediapipe FaceMesh iris + face capture
// Integrated with OTP, preview, and registration form
// ==============================

// --- Elements ---
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const sendOtpButton = document.getElementById("sendOtpButton");
const verifyOtpButton = document.getElementById("verifyOtpButton");
const inputOtp = document.getElementById("inputOtp");
const inputEmail = document.getElementById("inputEmail");

const captureFaceButton = document.getElementById("captureFace");
const captureIrisButton = document.getElementById("captureIris");
const faceImageInput = document.getElementById("face_image_b64");
const irisImageInput = document.getElementById("iris_image_b64");

const facePreview = document.getElementById("facePreview");
const irisPreview = document.getElementById("irisPreview");
const previewSection = document.getElementById("previewSection");

const registerButton = document.getElementById("registerButton");
const registrationForm = document.getElementById("registrationForm");
const otpMessage = document.getElementById("otpMessage");

// --- State ---
let isOtpVerified = false;
let faceCaptured = false;
let irisCaptured = false;
let faceMeshResults = null;
let captureLock = { face: false, iris: false };
let faceBox = null;

// --- Start Camera ---
async function startCamera() {
try {
const stream = await navigator.mediaDevices.getUserMedia({ video: true });
video.srcObject = stream;
await video.play();
canvas.width = video.videoWidth || 640;
canvas.height = video.videoHeight || 480;
} catch (err) {
console.error("Camera start failed:", err);
const faceBox = document.getElementById("faceBox");
if (faceBox) faceBox.innerHTML = '<div class="text-danger p-3">❌ Camera unavailable. Allow camera access.</div>';
}
}
startCamera();

// --- Helpers ---
function showOtpMessage(msg, isError = false) {
if (!otpMessage) return;
otpMessage.style.display = "block";
otpMessage.textContent = msg;
otpMessage.className = `form-text mb-3 ${isError ? "text-danger" : "text-success"}`;
}

function updateRegisterEnabled() {
registerButton.disabled = !(isOtpVerified && faceCaptured && irisCaptured);
}

// ---------------- MEDIAPIPE FACE MESH ----------------
const mpFaceMesh = new FaceMesh({
locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
});
mpFaceMesh.setOptions({
maxNumFaces: 1,
refineLandmarks: true,
minDetectionConfidence: 0.5,
minTrackingConfidence: 0.5
});
mpFaceMesh.onResults(onFaceMeshResults);

// Webcam FaceMesh
const cameraFeed = new Camera(video, {
onFrame: async () => { await mpFaceMesh.send({ image: video }); },
width: 640,
height: 480
});
cameraFeed.start();

// ---------------- FACE MESH CALLBACK ----------------
function onFaceMeshResults(results) {
faceMeshResults = results;
drawResults();
}

// ---------------- DRAW RESULTS ----------------
function drawResults() {
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // --- Face Count Detection with Visual Feedback ---
  const numFaces = faceMeshResults?.multiFaceLandmarks?.length || 0;
  
  // Draw colored border based on face count
  const borderWidth = 8;
  const borderColor = numFaces === 1 ? 'limegreen' : 'red'; // Green for 1 face, red for 0 or 2+
  
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = borderWidth;
  ctx.strokeRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth);
  
  // Display face count on canvas
  ctx.fillStyle = borderColor;
  ctx.font = '20px Arial';
  ctx.fillText(`Faces detected: ${numFaces}`, 10, 30);

  if (!faceMeshResults || !faceMeshResults.multiFaceLandmarks.length) {
    ctx.restore();
    return;
  }
  const landmarks = faceMeshResults.multiFaceLandmarks[0];if (!captureLock.face && isOtpVerified) {
captureLock.face = true;
captureFace(landmarks);
}
if (!captureLock.iris && isOtpVerified) {
captureLock.iris = true;
captureIrisCombined(landmarks);
}
ctx.restore();
}

// ---------------- CAPTURE FACE ----------------
function captureFace(landmarks) {
let xs = landmarks.map(l => l.x * canvas.width);
let ys = landmarks.map(l => l.y * canvas.height);

const minX = Math.min(...xs);
const maxX = Math.max(...xs);
const minY = Math.min(...ys);
const maxY = Math.max(...ys);

const w = maxX - minX;
const h = maxY - minY;

const faceCrop = ctx.getImageData(minX, minY, w, h);
const faceCanvas = document.createElement("canvas");
faceCanvas.width = w;
faceCanvas.height = h;
faceCanvas.getContext("2d").putImageData(faceCrop, 0, 0);

const dataUrl = faceCanvas.toDataURL("image/jpeg", 0.9);
faceImageInput.value = dataUrl;
facePreview.src = dataUrl;
previewSection.style.display = "block";
faceCaptured = true;
updateRegisterEnabled();
sendCropToServer(dataUrl, "face");
}

// ---------------- CAPTURE IRIS (COMBINED LEFT+RIGHT) ----------------
function captureIrisCombined(landmarks) {
const leftIris = getIrisCrop(landmarks, "left");
const rightIris = getIrisCrop(landmarks, "right");

const mergedCanvas = document.createElement("canvas");
mergedCanvas.width = leftIris.width + rightIris.width;
mergedCanvas.height = Math.max(leftIris.height, rightIris.height);
const mergedCtx = mergedCanvas.getContext("2d");
mergedCtx.drawImage(leftIris, 0, 0);
mergedCtx.drawImage(rightIris, leftIris.width, 0);

const dataUrl = mergedCanvas.toDataURL("image/jpeg", 0.9);
irisImageInput.value = dataUrl;
irisPreview.src = dataUrl;
previewSection.style.display = "block";
irisCaptured = true;
updateRegisterEnabled();
sendCropToServer(dataUrl, "iris");
}

// ---------------- HELPER: GET IRIS CROP ----------------
function getIrisCrop(landmarks, eye) {
const irisIndices = eye === "left" ? [468, 469, 470, 471] : [473, 474, 475, 476];
let xs = irisIndices.map(i => landmarks[i].x * canvas.width);
let ys = irisIndices.map(i => landmarks[i].y * canvas.height);

const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
const size = 50;

const cropCanvas = document.createElement("canvas");
cropCanvas.width = size * 2;
cropCanvas.height = size * 2;
const cropCtx = cropCanvas.getContext("2d");
cropCtx.drawImage(canvas, cx - size, cy - size, size * 2, size * 2, 0, 0, size * 2, size * 2);

return cropCanvas;
}

// ---------------- SEND TO SERVER ----------------
function sendCropToServer(dataURL, type) {
fetch(`/register_capture/${type}`, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ data: dataURL })
}).then(res => res.json()).then(res => {
if (res.status === "success") console.log(type + " uploaded");
else console.error(type + " upload failed");
});
}

// ---------------- OTP HANDLERS ----------------
sendOtpButton.addEventListener("click", async () => {
const email = inputEmail.value?.trim();
const name = document.getElementById("inputName").value.trim();
const aadhaar = document.getElementById("inputAadhaar").value.trim();
const phone = document.getElementById("inputPhone").value.trim();

if (!name || aadhaar.length !== 12 || phone.length !== 10 || !email) {
showOtpMessage("Fill name, Aadhaar(12 digits), phone(10 digits), email.", true);
return;
}

sendOtpButton.disabled = true;
sendOtpButton.innerText = "Sending...";
const fd = new FormData();
fd.append("email", email);

try {
const res = await fetch("/send_otp", { method: "POST", body: fd });
const data = await res.json();
if (data.status === "success") {
showOtpMessage(data.msg || "OTP sent.");
document.getElementById("otpSection").style.display = "block";
inputOtp.disabled = false;
verifyOtpButton.disabled = false;
sendOtpButton.innerText = "Resend OTP";
} else {
showOtpMessage(data.msg || "Failed to send OTP.", true);
sendOtpButton.innerText = "Send OTP";
}
} catch (err) {
console.error("send_otp error:", err);
showOtpMessage("Network/server error while sending OTP.", true);
sendOtpButton.innerText = "Send OTP";
} finally {
sendOtpButton.disabled = false;
}
});

verifyOtpButton.addEventListener("click", async () => {
const otp = inputOtp.value?.trim();
const email = inputEmail.value?.trim();
if (!otp || otp.length !== 6) { showOtpMessage("Enter 6-digit OTP.", true); return; }

verifyOtpButton.disabled = true;
verifyOtpButton.innerText = "Verifying...";
const fd = new FormData();
fd.append("otp", otp); fd.append("email", email);

try {
const res = await fetch("/verify_otp", { method: "POST", body: fd });
const data = await res.json();
if (data.status === "success") {
isOtpVerified = true;
showOtpMessage(data.msg || "OTP verified!");
captureFaceButton.disabled = false;
captureIrisButton.disabled = false;
verifyOtpButton.style.display = "none";
inputOtp.disabled = true;
sendOtpButton.style.display = "none";
updateRegisterEnabled();
} else {
isOtpVerified = false;
showOtpMessage(data.msg || "Invalid OTP.", true);
captureFaceButton.disabled = true;
captureIrisButton.disabled = true;
updateRegisterEnabled();
}
} catch (err) {
console.error("verify_otp error:", err);
showOtpMessage("Network/server error while verifying OTP.", true);
} finally {
verifyOtpButton.disabled = false;
verifyOtpButton.innerText = "Verify OTP";
}
});

// ---------------- FORM SUBMIT ----------------
registrationForm.addEventListener("submit", function(ev) {
if (registerButton.disabled) {
ev.preventDefault();
showOtpMessage("Complete OTP and capture face & iris before registering.", true);
return;
}
registerButton.disabled = true;
registerButton.innerText = "Registering...";
});

registerButton.addEventListener("click", function(ev) {
if (registerButton.disabled) ev.preventDefault();
});

console.log("Merged admin_voter_register script loaded. OTP + FaceMesh capture ready.");
