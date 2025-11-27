# Transfer Tracker

### Your Path to University Success

[![Live Demo](https://img.shields.io/badge/demo-online-green.svg)](YOUR_LIVE_DEMO_LINK_HERE)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Transfer Tracker** is a comprehensive dashboard designed to empower community college students in their journey to university transfer. It simplifies the complex process of tracking course requirements, monitoring grades, and visualizing progress toward transfer goals.

---

## Key Features

-   **Visual Progress Dashboard**: Get an instant snapshot of your transfer readiness with intuitive progress bars and status indicators.
-   **Smart Course Tracking**: Easily manage your course load. Track status (Not Started, Enrolled, Completed) and record grades.
-   **Goal-Oriented Design**: Set your current community college, target university, and major to keep your eyes on the prize.
-   **Personalized Advice**: Receive dynamic, data-driven recommendations based on your current progress and remaining requirements.
-   **Secure Authentication**: Robust user accounts powered by Supabase Auth ensure your data is private and secure.
-   **Responsive Interface**: A beautiful, mobile-friendly design built with Tailwind CSS and Shadcn UI.

## Tech Stack

This project is built with a modern, performance-focused technology stack:

-   **Frontend**: [React](https://react.dev/) (Vite), [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/)
-   **Backend / Database**: [Supabase](https://supabase.com/) (PostgreSQL, Auth)
-   **State Management**: React Query (TanStack Query)
-   **Icons**: Lucide React

## Getting Started

To run this project locally, follow these steps:

1.  **Clone the repository**
    ```bash
    git clone https://github.com/natinew77-creator/transfer-tracker.git
    cd transfer-tracker
    ```

2.  **Install dependencies**
    ```bash
    npm install
    # or
    bun install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory and add your Supabase credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Run the development server**
    ```bash
    npm run dev
    ```

5.  **Open in Browser**
    Navigate to `http://localhost:8080` to view the application.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

*Built with ❤️ for students, by student.*
