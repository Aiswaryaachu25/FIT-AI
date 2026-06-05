# 💪 FitAI — Smart Fitness Companion

A full stack AI-powered fitness web application built with Node.js, Express, MongoDB, and EJS.

## 🚀 Features

- 🔐 User Authentication (Register/Login with bcrypt password hashing)
- 📊 Dashboard with BMI overview
- 🔢 BMI Calculator with category (Underweight/Normal/Overweight/Obese)
- 🏋️ AI Workout Plan Generator (personalized based on your goal and BMI)
- 🥗 AI Diet Plan Generator (breakfast, lunch, dinner and snacks)
- 📈 Progress Tracker with weight history graph
- 💧 Daily Water Intake Tracker

## 🛠️ Tech Stack

- **Backend** — Node.js, Express.js
- **Database** — MongoDB, Mongoose
- **Frontend** — EJS, CSS
- **AI** — Groq API (LLaMA 3.3)
- **Security** — bcrypt

## ⚙️ Installation

1. Clone the repository
   git clone https://github.com/Aiswaryaachu25/fitai.git
   cd fitai

2. Install dependencies
   npm install

3. Create .env file
   PORT=3000
   DB_URL=mongodb://localhost:27017/fitai
   GROQ_API_KEY=your_groq_api_key

4. Start the server
   node app.js

5. Open browser
   http://localhost:3000

## 📁 Project Structure

fitai/
├── config/
│   └── db.js
├── models/
│   ├── user.js
│   └── progress.js
├── views/
│   ├── login.ejs
│   ├── signup.ejs
│   ├── dashboard.ejs
│   ├── bmicalculator.ejs
│   ├── workout.ejs
│   ├── diet.ejs
│   ├── progress.ejs
│   └── water.ejs
├── .env
├── server.js
└── package.json

## 🔑 API Used

- [Groq API](https://console.groq.com) — Free AI API using LLaMA 3.3 model
