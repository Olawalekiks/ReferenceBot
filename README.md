# Reference Bot API

A powerful backend service designed to query transaction references from a MySQL database, with features for advanced searching, data exporting, and a clean, user-friendly web interface.

## Features

- **Advanced Search**: Filter transactions by response code, provider, date range, and more.
- **Batch Querying**: Fetch details for multiple references in a single request.
- **Data Export**: Export query results to both **Excel (.xlsx)** and **CSV** formats.
- **Web Interface**: A simple, clean frontend for querying and exporting data.
- **Production-Ready Security**: Includes rate limiting, CORS, Helmet for security headers, XSS sanitization, and HPP.
- **Robust Error Handling**: A global error handler provides consistent and user-friendly error messages.
- **Structured Logging**: Detailed request and error logging using Winston.
- **Data Validation**: Uses Joi for strong validation of all incoming data.

## Project Structure

The project follows a professional MVC-like architecture, separating concerns for maintainability and scalability.

```
/
├── controllers/      # Handles request/response logic
├── public/           # Frontend assets (HTML, CSS, JS)
├── repositories/     # Handles all database interactions
├── route/            # Defines API endpoints
├── services/         # Business logic (e.g., exporting)
├── utils/            # Shared utilities (logger, error handler, etc.)
├── validators/       # Joi validation schemas
├── .gitignore        # Specifies files to ignore in git
├── app.js            # Main Express application setup
├── config.env.example # Template for environment variables
├── package.json      # Project dependencies and scripts
└── server.js         # The entry point that starts the server
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later recommended)
- [MySQL](https://www.mysql.com/) database

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone <your-repository-url>
    cd slack-reference-bot
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Set up environment variables:**
    -   Create a `config.env` file in the root of the project.
    -   Copy the contents of `config.env.example` into your new `config.env` file.
    -   Fill in the required values, especially your database credentials.

    ```env
    # Example config.env
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=your_secret_password
    DB_NAME=flw_account_card
    PORT=3000
    NODE_ENV=development
    FRONTEND_URL=http://localhost:3000
    ```

### Running the Application

-   **For Development (with auto-restarting):**
    ```sh
    npm run dev
    ```
    The server will start on `http://localhost:3000`.

-   **For Production:**
    ```sh
    npm start
    ```
    This runs the application in production mode.

## API Endpoints

-   `POST /api/references/batch`: Get details for multiple references.
-   `GET /api/references/search`: Search for references with query parameters.
-   `GET /api/references/:id`: Get a single reference by its ID.
-   `POST /api/references/export`: Export references to Excel or CSV.

---
_This README was generated with assistance from an AI developer tool._