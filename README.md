# Zenovise ManagePro | Smart Expense Tracker

A production-ready, feature-rich Smart Expense Tracker web application built with **React (Vite)**, **Node.js**, **Express.js**, **MongoDB**, and **Tailwind CSS**. It incorporates a sleek, glassmorphic UI supporting dark/light modes, interactive charting, spreadsheet/PDF export tools, and Google Gemini AI integrations for automated category detection, spending insights, savings advice, and a personal finance chatbot.

---

## Features

### 💻 Client Dashboard & Visualization
- **Session Authentication:** Fully secured JWT-based registration, login, and profile validation.
- **Glassmorphic Stats:** Displays Total Income, Total Expenses, Net Remaining Balance, and Monthly Budget metrics.
- **Goal Indicators:** Dynamic budget progress bars that track monthly limits, changing colors based on budget usage percentages (with over-budget alerts).
- **Interactive Visualizations:** Area charts for month-over-month cash flow trends and Doughnut charts for category expenditure weights (using Recharts).
- **Detailed History:** Comprehensive transactional registry table supporting search queries, type/category filters, custom date bounds, and ascending/descending sorting.
- **Report Exports:** Single-click exports of transaction registries directly into Microsoft Excel spreadsheets (`.xlsx`) or printable PDF summaries with custom styling (`.pdf`).
- **Dark Mode Support:** Class-based tailwind configuration with state storage syncing across browser sessions.

### 🤖 Gemini AI Integrations
- **Auto-Categorize:** Analyzes purchase descriptions (e.g. "latte at Starbucks" or "Uber to office") to dynamically assign transactions to standard categories (Food, Shopping, Travel, Bills, etc.).
- **Spending Summary:** Generates natural language analysis of monthly transactions, assessing financial health and highlighting major outflows.
- **Savings Coach:** Evaluates historical data to provide 3-4 actionable tips to curb spending and build savings.
- **Chatbot Companion:** A floating financial advisor widget ("Zenovise Wallet AI") that responds to queries like *"Where did I spend the most?"*, *"How much do I have left?"*, or *"Give me saving tips"* with context-aware responses based on actual transaction histories.
- *Note: A robust rule-based heuristic parser is automatically triggered if no Gemini API Key is provided, keeping features fully functional.*

---

## Directory Structure

```
smart-expense-tracker/
├── backend/                  # Node.js + Express MVC server
│   ├── config/               # DB connection configurations
│   ├── controllers/          # Business logic handlers (auth, transactions, budgets, AI)
│   ├── middleware/           # Token validation & global errors handlers
│   ├── models/               # Mongoose DB Schemas (User, Transaction, Budget)
│   └── routes/               # Express endpoints router pathways
└── frontend/                 # React client built with Vite & Tailwind
    ├── public/               # Public assets
    └── src/
        ├── components/       # Layouts, Skeletons, Sidebars, Modals, Charts, Chatbot
        ├── context/          # App-wide states (Auth Session, Theme Toggles)
        ├── pages/            # View routers (Login, Signup, Dashboard, Records, AI Reports)
        └── utils/            # Axios API instances, Excel/PDF exporter helpers
```

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally (default: `mongodb://127.0.0.1:27017/smart-expense-tracker`) or a MongoDB Atlas URI string.
- *Optional:* A Google Gemini API Key (obtain from [Google AI Studio](https://aistudio.google.com/)).

---

### Backend Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` configuration file (a template `.env.example` has been provided):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/smart-expense-tracker
   JWT_SECRET=replace_with_a_long_random_secret
   CLIENT_URL=http://localhost:5173
   
   # Optional: Add your Google AI Studio API key to activate Gemini AI
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. Start the server in development mode (launches with `nodemon` for auto-reloading):
   ```bash
   npm run dev
   ```
   *The server runs by default at `http://localhost:5000`.*

---

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The client dev server runs by default at `http://localhost:5173`.*

4. Open `http://localhost:5173` in your browser to explore the application!

---

## Technology Stack

- **Frontend:** React, Vite, React Router, Tailwind CSS, Recharts, Framer Motion, Axios, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), bcryptjs, Google Generative AI SDK
- **Database:** MongoDB
- **Export Formats:** Excel (`xlsx`), PDF (`jspdf`, `jspdf-autotable`)
