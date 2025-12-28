# Website Health Check

A web-based tool to analyze and report on the health of your website's infrastructure.

## ✨ Features

-   **DNS Analysis:** Resolves and displays DNS records for your domain.
-   **SSL Certificate:** Fetches and displays SSL certificate information.
-   **Security Headers:** Checks for the presence of important security headers.
-   **Performance Metrics:** Measures and displays key performance indicators.
-   **HSTS Support:** Verifies HSTS implementation.
-   **HTTP/2 Support:** Checks for HTTP/2 compatibility.
-   **Ping:** Pings your server to measure latency.

## 🚀 Live Demo

[Check out the live demo here!](https://sitemetrics.dev/)

_(Please be aware that the demo is running on a free-tier server, so it may be slow or unavailable at times.)_

## 🛠️ Technologies Used

-   [Next.js](https://nextjs.org/) - React framework for server-rendered applications.
-   [React](https://reactjs.org/) - JavaScript library for building user interfaces.
-   [TypeScript](https://www.typescriptlang.org/) - Typed superset of JavaScript.
-   [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework.
-   [Chart.js](https://www.chartjs.org/) - For data visualization.
-   [Mermaid](https://mermaid-js.github.io/mermaid/#/) - For generating diagrams and flowcharts.
-   [Zustand](https://github.com/pmndrs/zustand) - For state management.
-   [Mongoose](https://mongoosejs.com/) - MongoDB object modeling for Node.js.

## 💻 Getting Started

### Prerequisites

-   Node.js (v20 or higher)
-   Yarn

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/m00nbyte/website-health-check.git
    ```

2.  Install the dependencies:

    ```bash
    yarn install
    ```

3.  Set up your environment variables:

    ```bash
    cp .env.example .env
    ```

    You will need to add a `MONGODB_URI` to your `.env` file.

### Running the Application

1.  Start the development server:

    ```bash
    yarn dev
    ```

2.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🤝 Contributing

Contributions are welcome! Please feel free to open an issue or submit a pull request.

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## :heart: Like my work?

This project needs a :star: from you.
Don't forget to leave a star.

<a href="https://www.buymeacoffee.com/m00nbyte" target="_blank">
    <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" width="217" height="60">
</a>
