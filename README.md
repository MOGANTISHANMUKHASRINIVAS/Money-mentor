# 💰 Money Mentor: The AI-Powered Financial Ecosystem

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Tech: React 19](https://img.shields.io/badge/Tech-React_19-blue.svg)](https://react.dev/)
[![AI: Google Gemini](https://img.shields.io/badge/AI-Google_Gemini-orange.svg)](https://deepmind.google/technologies/gemini/)

Money Mentor is a state-of-the-art, production-level fintech platform designed to unify fragmented financial tools into a single, intelligent dashboard. By leveraging Google Gemini AI, real-time market data, and advanced financial engineering, it provides users with actionable insights to achieve Financial Independence and Retire Early (FIRE).

---

## 🚀 Problem Statement

Managing personal finance today is fragmented. Users bounce between tax calculators, retirement spreadsheets, and portfolio trackers, leading to:
- **Decision Fatigue**: Too much data, too little insight.
- **Inaccurate Planning**: Spreadsheets don't account for real-time market volatility or tax law changes.
- **Siloed Information**: Investment data doesn't "talk" to retirement goals.

**Money Mentor** bridges this gap with an AI-first approach that analyzes your entire financial profile holistically.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion (for smooth micro-interactions) |
| **Backend/Cloud** | Firebase (Firestore NoSQL, Authentication, Real-time Sync) |
| **AI Engine** | Google Gemini 1.5 Pro (Strategic Analysis), Vapi.ai (Voice Assistant) |
| **Data Orchestration** | Node.js, Express, MCP (Model Context Protocol) for Stock Quotes |
| **Visualizations** | Three.js (3D Elements), Lucide React (Icons), Custom SVG Engines |
| **Integrations** | EmailJS (Reporting), Yahoo Finance API, Nodemailer |

---

## 🏗️ System Architecture

The ecosystem consists of two primary components:
1. **The UI Dashboard**: A sophisticated React application for end-user interaction.
2. **The MCP Stock Server**: A dedicated Node.js server using Model Context Protocol to fetch and serve real-time market data securely.

```mermaid
graph TD
    User((User)) <--> UI[React Dashboard]
    UI <--> FB[(Firebase Firestore / Auth)]
    UI <--> Gemini[[Google Gemini AI]]
    UI <--> MCP[Stock Quotes MCP Server]
    MCP <--> YF((Real-time Market Data))
    UI <--> Email[EmailJS / Node Reporting]
    UI <--> Voice[[Vapi.ai Voice Interface]]
```

---

## 🔄 Core Workflow & Features

### 1. Unified Onboarding
A multi-step, conditional wizard collects user data:
- **Income & Expenses**: Base salary, variable pay, and monthly burn rate.
- **Asset Inventory**: Mutual Funds, PPF, EPF, NPS, and Cash.
- **Risk Profiling**: Categorizing users into Conservative, Moderate, or Aggressive investors.
- **Goal Setting**: Target retirement age and desired post-retirement lifestyle.

### 2. The Financial Command Center (Dashboard)
- **Health Score**: A proprietary algorithm calculating a score out of 100 based on savings rate, insurance coverage, and asset-to-goal ratio.
- **Live Ticker**: Real-time stock prices and portfolio tracking.
- **Quick Insights**: AI-detected gaps in tax savings or insurance.

### 3. Specialized Financial Engines
- **🔥 FIRE Planner**: Simulates retirement corpus required based on inflation, expected returns, and current age.
- **⚖️ Tax Wizard**: Real-time comparison between Indian Old and New Tax Regimes, identifying missed deductions (80C, 80D, HRA).
- **🔬 MF X-Ray**: Deep-dive into Mutual Fund portfolios to detect stock overlap and concentration risks.
- **👫 Couple Planner**: Collaborative planning for joint wealth creation and shared life goals.
- **✨ Life Event Advisor**: AI-driven simulations for major life events like marriage, home purchase, or education funding.

---

## 🧪 Algorithms & Techniques

### Financial Health Score
$$Score = \min(100, \text{Savings Rate} + \text{Risk Alignment} + \text{Portfolio Maturity} + \text{Insurance Coverage})$$
*Calculated using weighted parameters to ensure holistic wellness.*

### Tax Optimization Logic
The system performs a dual-pass calculation:
1. **Regime A (Old)**: Deductions-based (80C, 80D, Home Loan interest, NPS).
2. **Regime B (New)**: Lower slabs, no deductions.
*It then highlights the delta and provides a "Verdict" to save the maximum amount.*

---

## 📈 Use Cases
- **Retirement Planning**: "Can I retire by 45 with 1 Cr corpus?"
- **Tax Optimization**: "Should I switch to the new tax regime this year?"
- **Risk Management**: "Is my portfolio too exposed to small-cap stocks?"
- **Collaborative Finance**: "How much should my spouse and I save for our child's higher education?"

---

## ⚠️ Limitations & Future Work

### Current Limitations
- **Manual Ingestion**: High-precision analysis requires manual entry of asset balances.
- **Tax Focus**: Currently optimized for the Indian Financial System.

### The Roadmap
- **[ ] Account Aggregator (AA) Integration**: Automatic fetching of bank and MF statements via SEBI-approved protocols.
- **[ ] Multi-Currency Support**: For NRI users and global financial tracking.
- **[ ] Predictive AI Models**: Using historical trend analysis to predict future portfolio performance under various economic scenarios.
- **[ ] Mobile Companion App**: React Native app for on-the-go expense tracking.

---

## 🛠️ Installation & Setup

1. **Clone the repository**
2. **Frontend Setup**:
   ```bash
   cd "UI Dashboard"
   npm install
   npm run dev
   ```
3. **MCP Server Setup**:
   ```bash
   cd "StockQuotes.MCP-main"
   npm install
   npm run build
   ```
4. **Environment Variables**: Configure `.env.local` with your Firebase, Gemini, and Vapi.ai credentials.

---

*Made with ❤️ by the Money Mentor Team*
