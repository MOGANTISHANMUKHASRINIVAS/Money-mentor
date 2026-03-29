# 🏦 Money Mentor — Intelligent Financial Advisor

> **Elevate your financial clarity with AI-driven insights.**

Money Mentor is a high-performance, responsive financial dashboard providing users with deep analytics on their investments, tax optimization, and retirement planning.

---

## ✨ Core Features

### 🖥️ Smart Dashboard
- **Financial Wellness Score**: A live metric summarizing your overall financial health ($0-100$).
- **Net Worth & Portfolio Tracking**: Unified view of Mutual Funds, PPF, EPF, and NPS.
- **AI-Guided Actions**: Personalized suggestions directly on your dashboard.

### 🔥 FIRE (Financial Independence, Retire Early) Planner
- **Corpus Simulation**: Automated calculation of retirement corpus based on inflation and life expectancy.
- **SIP Gap Analysis**: Personalized roadmap showing exactly how much more you need to save monthly.

### ⚖️ Tax Optimization Wizard
- **Regime Comparison**: Side-by-side analysis of Old vs New Indian Tax Regimes.
- **Missing Deductions**: Scans your profile to find unutilized tax benefits (HRA, 80C, 80D).

### 🔬 Portfolio X-Ray (Mutual Fund Analysis)
- **Concentration Risk**: Identifies stocks being held across multiple funds.
- **Asset Allocation**: Breakdowns by Large-cap, Mid-cap, and Small-cap weightage.

### 👫 Future-Proofing
- **Couple Planner**: Shared wealth goals and joint liability management.
- **Life Events**: Strategic planning for marriage, buying a home, or child education.

---

## 🛠️ Technical Implementation

### Frontend Architecture
- **Framework**: [React 19](https://react.dev/) with [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **State & Logic**: 
  - `ai-money-mentor.jsx`: The central orchestrator for the dashboard state.
  - `utils.js`: Specialized financial math engines (SIP, Retirement, Tax).
- **Icons**: [Lucide React](https://lucide.dev/) for crisp, scalable visuals.

### AI Integration
- **Google Gemini 1.5 Pro**: Analyzes `financialProfile` JSON to generate strategic advice.
- **Vapi.ai**: Integrated voice assistant for a conversational financial experience.

### Real-Time Services
- **Firebase**: Handles secure authentication and stores user financial profiles.
- **EmailJS**: Sends AI-generated reports directly to user's registered emails.
- **MCP Server**: Connects to the [Model Context Protocol](https://github.com/modelcontextprotocol) for real-time stock quotes.

---

## 🏗️ Folder Structure

```text
src/
├── components/          # Reusable UI modules (Charts, Forms, Logic)
│   ├── FirePlanner.jsx  # Retirement simulation logic
│   ├── TaxWizard.jsx    # Tax regime comparison engine
│   ├── MfXray.jsx       # Portfolio deep-dive tool
│   └── ...
├── utils/               # Shared logic & financial math
├── firebase.js          # Cloud DB & Auth configuration
├── stockQuotesApi.js    # Data fetching logic
└── ai-money-mentor.jsx  # Main application entry point
```

---

## 🚦 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Setup Environment**:
   Create a `.env` file with your **Firebase**, **Gemini**, and **Vapi** keys.
3. **Run Dev Server**:
   ```bash
   npm run dev
   ```

---

*Money Mentor is for informational purposes only. Please consult a SEBI Registered Investment Advisor (RIA) before making investment decisions.*
