# NeuroPulse

An emotion-aware learning platform built for kids with dyslexia. It reads facial expressions in real time using MediaPipe FaceMesh and a custom-trained Transformer model, then adapts the UI and content based on how the child is feeling — colors, motivation clips, difficulty pacing, all of it.

Built as a full-stack project across three separate services: a React frontend, an Express backend, and a Flask AI service.

---

## Privacy first

No images are ever captured, stored, or transmitted. The webcam feed is processed entirely on the client side — MediaPipe extracts 468 numerical landmark coordinates (x, y, z positions of facial points) from each frame, and only those numbers are sent to the AI service. The raw video never leaves the browser. There is no photo, no frame, no recording — just geometry.

---

## How it works

The frontend captures webcam frames locally and extracts 468 facial landmarks using MediaPipe. Those landmark coordinates get sent to the Flask service, which runs them through the Emotion Transformer and returns one of six predictions: Happy, Sad, Angry, Fear, Disgust, or Neutral. The backend handles auth and stores session reports in MongoDB.

---

## Project structure

```
NEUROPULSE/
├── AImodel/
│   ├── app.py                        # Flask inference server
│   ├── train.py                      # Training script
│   ├── backend/                      # Saved weights + normalization stats
│   └── JoyVerseDataSet_Filled.xlsx   # Custom dataset (468 landmarks × samples)
├── backend/
│   ├── models/                       # Mongoose schemas
│   ├── routes/                       # API routes
│   └── server.js                     # Express entry point
├── frontend/
│   ├── src/
│   │   ├── components/               # Child, Admin, SuperAdmin dashboards + game
│   │   ├── styles/                   # CSS per interface
│   │   └── utils/                    # Axios setup, JWT helpers
│   └── index.html
└── README.md
```

---

## Getting started

You need Node.js, Python 3.9+, and MongoDB running locally (or a URI for Atlas).

### 1. AI service

```bash
cd AImodel
pip install torch flask flask-cors numpy pandas scikit-learn openpyxl
python app.py
```

Runs on **port 5000**. To retrain the model, run `python train.py` — weights save to `AImodel/backend/`.

### 2. Backend

```bash
cd backend
npm install
```

Copy the example file and fill in your values:

```bash
cd backend
cp .env.example .env
```

Use this `.env` file for local secrets:

```
MONGO_URI=mongodb://localhost:27017/neuropulse
JWT_SECRET=your_secret_here
PORT=3000
AI_SERVICE_URL=http://localhost:5000
```

```bash
npm start
```

Runs on **port 3000**.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on **port 5173**. Open `http://localhost:5173`.

---

## The AI model

Input is 468 landmarks (x, y, z each) → flattened to a 1404-dim vector → normalized → passed through:

- Linear projection: 1404 → 128
- Transformer Encoder (8 attention heads)
- Dropout (0.3)
- FC classification layer → 6 classes

Dataset is custom-collected and stored in `JoyVerseDataSet_Filled.xlsx`.

---

## Roles

**Child** — plays a Word Unscramble drag-and-drop game. Background colors and motivational media shift based on detected emotion.

**Admin (therapist/parent)** — dashboard with per-child game reports, emotion trend charts, and account management.

**SuperAdmin** — manages admin accounts, toggles activation status.

---

## Stack

- Frontend: React, Vite, MediaPipe FaceMesh, Axios, Chart.js
- Backend: Node.js, Express, MongoDB, Mongoose, Multer
- AI: Python, PyTorch, Flask, NumPy, Scikit-learn
- Auth: JWT

---

## Notes

- All three services need to be running before opening the frontend.
- The AI service must be up before the backend starts routing landmark data.
- Profile photo uploads are handled by Multer — check `backend/routes` for the endpoint.