# Transfer Tracker 🎓

### Built by Students, For Students

[![Live Demo](https://img.shields.io/badge/demo-online-green.svg)](https://transfer-tracker-demo.vercel.app) <!-- Replace with actual link -->
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Transfer Tracker** is the intelligent roadmap for community college students. Built by a transfer student who lived the struggle, it simplifies the complex journey to university admission. Stop guessing and start planning with a tool that understands your goals.

---

## ✨ Key Features

-   **🤖 AI Academic Advisor**: Chat with a context-aware AI that knows your courses and goals. Upload transcripts (PDF/Images), ask "what if" questions, and even **edit your past messages** to explore different scenarios.
-   **📋 Intelligent Task Management**: Stay on top of deadlines with a Kanban-style task board. Features **color-coded status accents**, AI-powered task creation, and smart reminders.
-   **💎 Premium "Liquid Glass" UI**: Experience a modern, fluid interface with **floating buttons**, glassmorphism effects, and smooth animations that make planning feel effortless.
-   **📊 Visual Progress Dashboard**: Track your GPA, credit progress, and transfer readiness at a glance with beautiful charts and gauges.
-   **🎯 Target University Roadmap**: Keep your eyes on the prize. Set your target university and major to get personalized recommendations.
-   **🔒 Secure & Private**: Your academic data is encrypted and stored securely using Supabase Auth.

## 🛠️ Tech Stack

Built with a modern, performance-focused stack:

-   **Frontend**: [React](https://react.dev/) (Vite), [TypeScript](https://www.typescriptlang.org/)
-   **AI**: [Google Gemini](https://deepmind.google/technologies/gemini/) (Context-aware advising)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/) (Custom "Liquid Glass" Theme)
-   **Backend**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Realtime)
-   **State**: React Query (TanStack Query)

## 🚀 Getting Started

1.  **Clone the repository**
    ```bash
    git clone https://github.com/natinew77-creator/transfer-tracker.git
    cd transfer-tracker
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file with your credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    VITE_GEMINI_API_KEY=your_gemini_api_key
    ```

4.  **Run the dev server**
    ```bash
    npm run dev
    ```

## 🤝 Contributing

Contributions are welcome! This is a tool for students, by students. Feel free to open an issue or submit a Pull Request.

---

*Built by Natneal B.*
