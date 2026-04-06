# AI-Enabled Grid System for Electrical Stability

A MERN stack full-stack application for real-time electrical grid stability monitoring, load visualization, and micro-blackout prediction. 

## Features
- **JWT Authentication Flow** (Register/Login).
- **Simulated Real-time Visualizations** (Vite + React ChartJS + Tailwind CSS).
- **Manual & Autonomous Grid Generators**: Toggle between manually feeding grid data or allowing an automated background cycle to generate randomized real-world conditions.
- **Predictive Fault Detection Engine**: Flags dangerous load/voltage drifts.
- **Micro-blackout AI-style Prediction**: Detects steady increases in load concurrent with steady decreases in voltage to preemptively warn of micro-blackout conditions.

## Project Structure
- `/backend`: Node/Express Server running on port 5000. Connected to local Mongoose `aigrid_db`.
- `/frontend`: Vite React App using Tailwind ecosystem.

## How to Run

1. Make sure you have **Node.js** and **MongoDB** installed and running locally on port 27017.
2. Ensure you are in the project root directory.
3. Install all necessary dependencies in one go:
   ```bash
   npm install
   ```
   *(This will automatically install both root dependencies and run `npm install` across frontend/backend folders internally)*.
4. Boot both servers simultaneously:
   ```bash
   npm start
   ```

5. The system will start on your browser automatically (`http://localhost:5173`).
