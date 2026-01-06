# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability, please email **natinew77@gmail.com** instead of using the issue tracker.

We'll respond within 48 hours and work with you to resolve the issue.

## Supported Versions

Currently supporting version 1.0.0

## Known Limitations

- **Gemini API Key**: The API key is currently exposed in client-side code for demonstration purposes. This is a known limitation of the current serverless architecture. Do not use production/paid API keys in this codebase without migrating the AI logic to a secure backend.
- **Local Storage**: The Demo mode stores data in `localStorage`.
