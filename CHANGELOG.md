# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-06

### Added
- **Intelligent Transcript Parsing:** Upload PDF transcripts for instant extraction of course history.
- **Smart Advisor Chat:** AI-powered academic advisor using Google Gemini.
- **Real-Time Progress Tracking:** Dynamic charts for credits, GPA, and transfer requirements.
- **"Liquid Glass" UI:** Modern, responsive interface with glassmorphism and animations.
- **Instant Guest Demo:** One-click demo mode without signup.
- **Documentation:** Comprehensive README, Contributing Guidelines, Security Policy, and Code of Conduct.

### Changed
- Refactored `Transfer-Tracker` for public release.
- Updated tech stack to include latest Shadcn UI and TanStack Query patterns.
- Optimized performance for "The Problem" section animations.

### Security
- Implemented environment variable protection for API keys.
- Established security policy for vulnerability reporting.
- Wrapped production console logs in dev-only checks to ensure clean production environment.

### Fixed
- Fixed truncated sentence in `README.md`.
- Resolved strict TypeScript lint errors in common UI components (`Textarea`, `Command`).
- Fixed variable scope issues in API edge functions.
