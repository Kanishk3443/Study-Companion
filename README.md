# AI Study Companion

A smart, AI-powered study assistant built with React, Vite, and Google's Gemini API. Upload your notes, ask questions about them, generate quizzes, plan your study schedule, and receive project and career guidance — all in one application.

## Overview

AI Study Companion combines document retrieval, conversational AI, and study-planning tools into a single interface. It uses Retrieval-Augmented Generation (RAG) to let users query their own notes and documents, alongside modules for quiz generation, study planning, project mentorship, and career counseling.

## Features

- **Document Manager** — Upload and index notes and PDFs for retrieval
- **Ask Your Notes** — Query uploaded material directly using RAG-based search
- **Quiz Generator** — Generate quizzes automatically from study material
- **Study Planner** — Build and track a personalized study schedule
- **Project Mentor** — Receive AI-driven feedback and direction on projects
- **Career Counselor** — Get career guidance tailored to individual interests and skills
- **Smart Router** — Automatically directs queries to the appropriate module

## Tech Stack

| Layer     | Technology                                   |
|-----------|-----------------------------------------------|
| Frontend  | React 19, TypeScript, Vite 6, Tailwind CSS 4  |
| Backend   | Express, Node.js                              |
| AI        | Google Gemini API (`@google/genai`)           |
| Utilities | PDF parsing (`pdf-parse`), Lucide icons, Motion |

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── DocumentManagerModal.tsx
│   │   ├── AskNotesChat.tsx
│   │   ├── StudyPlannerView.tsx
│   │   ├── ProjectMentorView.tsx
│   │   ├── QuizView.tsx
│   │   ├── CareerCounselorView.tsx
│   │   ├── SmartRouterBar.tsx
│   │   └── Header.tsx
│   ├── data/
│   │   └── sampleNotes.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── server.ts          # Express backend, handles Gemini API calls
├── vite.config.ts
├── package.json
└── .env.example
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- A [Gemini API key](https://ai.google.dev/)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/ai-study-companion.git
   cd ai-study-companion
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root and add your API key:
   ```env
   GEMINI_API_KEY="your-gemini-api-key-here"
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open the local URL displayed in the terminal.

### Available Scripts

| Command         | Description                                |
|-----------------|----------------------------------------------|
| `npm run dev`   | Start the development server                |
| `npm run build` | Build the application and server for production |
| `npm start`     | Run the production build                    |
| `npm run lint`  | Type-check the project with TypeScript      |
| `npm run clean` | Remove build artifacts                      |

## Environment Variables

| Variable         | Description                                        |
|-------------------|------------------------------------------------------|
| `GEMINI_API_KEY`  | Required. API key used for Gemini AI functionality  |
| `APP_URL`         | Optional. Used for self-referential links and callbacks |

## Contributing

Contributions, issues, and feature requests are welcome. Please open an issue or submit a pull request via the repository's issue tracker.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
