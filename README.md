<div align="center">
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/Llama_3-0467DF?style=for-the-badge&logo=meta&logoColor=white" />
</div>

<br />

<div align="center">
  <h1 align="center">IShowPrompt 🚀</h1>
  <p align="center">
    <strong>Turn a single sentence into an exhaustive, production-grade AI Master Prompt.</strong>
  </p>
  <p align="center">
    <a href="https://ishowprompt.duckdns.org"><b>Live Demo: ishowprompt.duckdns.org</b></a>
  </p>
</div>

<hr />

## 🌟 The Problem
How many times have you asked an AI to build an app, only for it to spit out messy, incomplete, or disjointed code? The problem isn't the AI—**it's the prompt.** To get production-ready software, you need a highly structured, multi-section master prompt that covers UX, Database architecture, API routes, Security, and Scaling. 

Writing those takes hours. **IShowPrompt** does it in seconds.

## ✨ Features
- **🧠 15-Stage AI Pipeline**: Feed the system a basic idea, and it expands it into an exhaustive 15-section technical blueprint.
- **🎨 Stunning Glassmorphism UI**: A truly premium interface built with React, featuring dynamic video backgrounds, macOS-native typography, and torch-light hover effects.
- **🔐 User Authentication**: A mock login system built with Zustand to elegantly gate access.
- **🗄️ History Dashboard**: All generated prompts are securely saved via a Node/Express backend to a Prisma SQLite database. Access your previous ideas anytime.
- **📋 1-Click Export**: Copy the entire formatted prompt to your clipboard or download it as a `.md` markdown file to feed directly into Claude, Cursor, or ChatGPT.

---

## 🛠️ Tech Stack

### Frontend
- **React 18** (Vite)
- **React Router v6**
- **Zustand** (State Management)
- **CSS3** (Glassmorphism & Custom Animations)

### Backend
- **Node.js & Express**
- **Prisma ORM** (SQLite Database)
- **Groq API** (Llama-3-70b/8b language models for lightning-fast inference)

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/goutham-05-raj/IShowPrompt.git
cd IShowPrompt
```

### 2. Setup the Backend
```bash
cd server
npm install

# Setup Prisma Database
npx prisma generate
npx prisma db push

# Start the Backend Server (runs on Port 3000)
npm run dev
```

### 3. Setup the Frontend (In a new terminal)
```bash
cd client
npm install

# Start the Vite Frontend (runs on Port 5173)
npm run dev
```

### 4. Environment Variables
Create a `.env` file in the `server` directory and add your Groq API key:
```env
GROQ_API_KEY=your_groq_api_key_here
PORT=3000
```

---

## 💡 How it Works
1. **Enter Idea**: "A ride-sharing app for pet owners."
2. **Set Constraints**: "Must use React Native and Supabase."
3. **Generate**: The backend orchestrates a multi-pass LLM pipeline to architect your app across 15 technical dimensions (Roles, UI/UX, DB, CI/CD, Security, etc.).
4. **Build**: Download the `.md` file, paste it into your favorite AI coding assistant, and watch it build the app flawlessly on the first try.

---

<div align="center">
  <i>Built with ❤️ for developers who hate writing boiler-plate prompts.</i>
</div>
