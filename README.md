# Transfer Tracker
### The Intelligent Roadmap for Community College Students

![Transfer Tracker Hero](https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2070&auto=format&fit=crop)
*(Replace with a screenshot of your dashboard)*

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Try_It_Now-blue?style=for-the-badge)](https://transfer-tracker-demo.vercel.app)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-181818?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)

---

## Why Transfer Tracker?

Transferring from community college to a 4-year university is **complicated**. Credits get lost, requirements are unclear, and advising appointments are scarce. 

**Transfer Tracker** solves this by acting as a **24/7 AI Academic Advisor**. It helps students plan their semesters, track their GPA, and ensure every credit counts towards their dream university.

> *"I built this because I lived the struggle. I wanted to stop guessing and start planning."* — Natneal B.

---

## Key Features

### AI-Powered Transcript Import
Stop manual entry. Upload a PDF of your transcript, and our **Gemini AI** integration instantly parses it to populate your course history, grades, and credits.

### ⚡ Instant Demo Mode (For Recruiters)
Want to see the app in action without creating an account?
*   Click **"Guest Access (Demo)"** on the login screen.
*   Instantly load a **randomized, realistic student profile**.
*   Explore the dashboard, drag-and-drop courses, and interact with the UI immediately.

### Context-Aware AI Advisor
Chat with an AI that actually knows *your* data.
*   *"Will I graduate on time if I drop Calculus?"*
*   *"What electives do you recommend for a CS major?"*
The advisor uses your specific course history to give personalized answers.

### "Liquid Glass" UI
A premium, modern interface designed to make academic planning feel less like a chore and more like a vision board. Features glassmorphism, smooth animations, and intuitive drag-and-drop interactions.

---

## Technical Implementation

This project demonstrates proficiency in modern full-stack development:

*   **Frontend Architecture**: Built with **React (Vite)** and **TypeScript** for type safety and performance.
*   **State Management**: Utilizes **React Context** for global demo state and **TanStack Query** for efficient server state management.
*   **Backend as a Service**: Leverages **Supabase** for PostgreSQL database, Authentication, and Row Level Security (RLS).
*   **AI Integration**: Direct integration with **Google Gemini API** for natural language processing and document parsing.
*   **UI/UX**: Custom design system using **Tailwind CSS** and **Shadcn UI**, focusing on accessibility and responsiveness.

## Getting Started Locally

1.  **Clone the repo**
    ```bash
    git clone https://github.com/natinew77-creator/transfer-tracker.git
    ```
2.  **Install dependencies**
    ```bash
    npm install
    ```
3.  **Setup Environment**
    Create a `.env` file:
    ```env
    VITE_SUPABASE_URL=your_url
    VITE_SUPABASE_ANON_KEY=your_key
    VITE_GEMINI_API_KEY=your_key
    ```
4.  **Run Development Server**
    ```bash
    npm run dev
    ```

---

## Contact

**Natneal B.**  
[LinkedIn](https://linkedin.com/in/yourprofile) • [GitHub](https://github.com/natinew77-creator) • [Email](mailto:your.email@example.com)
