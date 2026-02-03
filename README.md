README - Smart Voting Through Iris Recognition
Project Title
Smart Voting Through Iris Recognition
Introduction
The Smart Voting System using Iris Recognition is designed to enhance the security and transparency of the voting process. The system leverages biometric iris recognition to authenticate eligible voters, preventing duplicate or fraudulent voting. By integrating iris scanning technology with digital voting mechanisms, this project ensures accurate identification and secure voting.
Objectives
- To eliminate fake and duplicate voting using reliable biometric authentication.
- To provide a secure and user‑friendly voting experience.
- To ensure only eligible voters can cast their vote once.
- To promote digital transformation in the democratic process.
Why Iris Recognition?
- Iris patterns are unique and stable throughout a person's lifetime.
- Higher accuracy compared to fingerprint or facial recognition.
- Difficult to forge or duplicate, increasing system security.
Tech Stack
-  Frontend: HTML, CSS, JavaScript (Webcam capture)
-  Backend: Python Flask
-  Biometrics: OpenCV, Mediapipe, ORB Feature Matching
-  Database: MySQL (XAMPP / WAMP / Localhost)
-  Email Service: Gmail SMTP
-  Deployment: Local server / Render / Railway
Project Structure

smart-voting/
│
├── static/
│   ├── uploads/
│   │   ├── face/        # Saved face images
│   │   └── iris/        # Saved iris images
│   └── temp/            # Temporary image storage
│
├── templates/           # All HTML pages
│   ├── index.html
│   ├── admin_home.html
│   ├── admin_login.html
│   ├── admin_voter_register.html
│   ├── candidate_register.html
│   ├── manage_registration.html
│   ├── vote_results.html
│   └── ... etc.
│
├── app.py               # Main application
├── requirements.txt     # Python dependencies
└── README.md
Installation & Setup

1. Install dependencies:
 pip install -r requirements.txt
2. Connect a supported web camera.
3. Run the backend server: 
 python app.py
 Usage
- Admin registers voters and stores iris patterns in database.
- Voter visits polling booth and scans their iris.
- System validates voter identity & enables voting.
- Once vote is cast, the system prevents multiple attempts.
- Vote records are stored securely.
Iris Recognition Workflow
- Capture high‑resolution eye image
- Detect iris region using image processing
- Convert iris to digital features using algorithms
- Match features with stored voter database
- Approve or reject authentication
Algorithms Used 
- Mediapipe facemesh for feature detection and extraction
- ORB for matching algorithm
Future Enhancements
- Integration with blockchain for tamper‑proof vote storage
- Mobile‑based iris recognition system for remote voting
- Cloud‑based data security and end‑to‑end encryption
Contributors
Manyashree H J ,Ashwini C N, Sahana M, Someshekar B
License
This project is for academic and research purposes. Commercial use requires permission.
