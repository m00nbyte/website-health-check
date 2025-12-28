# GEMINI.md - Website Health Check Analyzer

## Project Overview

This is a Next.js 14 web application called "Website Health Check Analyzer". It provides a comprehensive analysis of a website's infrastructure health, including DNS configuration, SSL certificates, security headers, performance metrics, and more. The project is built with TypeScript and utilizes modern web technologies.

The frontend is built with React and Tailwind CSS, and uses `chart.js` and `mermaid` for data visualization. State management is handled by `zustand`. The backend is built with Next.js API routes and uses `mongoose` to interact with a MongoDB database.

The core analysis logic is located in `src/libs/analyze/` and is orchestrated by `src/libs/analyze/index.ts`. The main page of the application is `src/app/page.tsx`, which is a client-side component that fetches data from the API and displays the results.

## Building and Running

To get the project up and running, you'll need to have Node.js and yarn installed.

1.  **Install dependencies:**

    ```bash
    yarn install
    ```

2.  **Run the development server:**

    ```bash
    yarn dev
    ```

    The application will be available at `http://localhost:3000`.

3.  **Build for production:**

    ```bash
    yarn build
    ```

4.  **Run in production mode:**

    ```bash
    yarn start
    ```

5.  **Lint the code:**

    ```bash
    yarn lint
    ```

## Development Conventions

*   **Components:** Components are located in `src/components/`. They are organized into subdirectories based on their functionality (e.g., `cta`, `results`, `stats`).
*   **State Management:** The project uses `zustand` for global state management. The store is defined in `src/store/analysis-store.ts`.
*   **API Routes:** API routes are located in `src/app/api/`.
*   **Analysis Logic:** The core analysis logic is in `src/libs/analyze/`. Each analysis type (DNS, SSL, etc.) has its own file.
*   **Styling:** The project uses Tailwind CSS for styling. Global styles are defined in `src/styles/global.sass`.
*   **Types:** TypeScript types are defined in `src/types/`.
*   **Utils:** Utility functions are located in `src/utils/`.
*   **Hooks:** Custom React hooks are located in `src/hooks/`.
*   **Models:** Mongoose models are defined in `src/models/`.
