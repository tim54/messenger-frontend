# Messenger Frontend

This is the frontend for a real-time messaging application, built with React, Vite, and TypeScript.

## Features

*   User registration and login
*   View a list of conversations
*   Create and delete conversations
*   Send and receive messages in real-time
*   View message history for a conversation

## Tech Stack

*   **Framework:** React
*   **Build Tool:** Vite
*   **Language:** TypeScript
*   **Containerization:** Docker, Docker Compose
*   **Web Server:** Nginx

---

## Getting Started

### Prerequisites

*   [Node.js](https://nodejs.org/) (version 18 or higher)
*   [npm](https://www.npmjs.com/) or another package manager

### Local Development

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd messenger-frontend
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Run the development server**
    ```bash
    npm run dev
    ```
    The application will be running at `http://localhost:5173`. The development server proxies API requests to `http://localhost:8080` as configured in `vite.config.ts`.

---

## Running with Docker

You can also run the application in a production-like environment using Docker.

### Prerequisites

*   [Docker](https://www.docker.com/products/docker-desktop)
*   [Docker Compose](https://docs.docker.com/compose/install/) (usually included with Docker Desktop)

### Instructions

1.  **Build and run the container**
    From the root directory of the project, run:
    ```bash
    docker-compose up --build
    ```
    This command will build the Docker image for the application and start the container.

2.  **Access the application**
    Open your browser and navigate to `http://localhost:5173`.

3.  **Stop the container**
    To stop the application, press `Ctrl+C` in the terminal where `docker-compose` is running, or run the following command in another terminal:
    ```bash
    docker-compose down
    ```