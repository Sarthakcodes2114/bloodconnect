# BloodConnect Backend

This is the backend server for the BloodConnect application.

## Prerequisites
-   [Node.js](https://nodejs.org/) installed.
-   [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally, or a MongoDB Atlas connection string.

## Setup
1.  Navigate to the `server` directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Ensure your `MONGODB_URI` in `.env` is correct.

## Running the server
-   Start the server:
    ```bash
    npm start
    ```
-   For development (auto-reload):
    ```bash
    npm run dev
    ```

The API will be available at `http://localhost:5000`.
