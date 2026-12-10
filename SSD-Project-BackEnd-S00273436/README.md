# Irish Computer Land

This is a student project built with Express.js and TypeScript.

## Overview
This project is the backend application for the "Irish Computer Land" store. It provides an API to help users find computers that fit their specific needs. The project is built using a layered architecture, separating concerns into controllers, services, and data access layers to ensure maintainability and scalability.

## Author
Ivan Marchenko

## Setup Instructions

### Prerequisites
- Node.js
- npm (Node Package Manager)

### Installation
1. Clone the repository:
```bash
git clone https://github.com/your-username/irish-computer-land.git
cd irish-computer-land
```

2. Install dependencies:
```bash
npm install
```

3. Environment Configuration
Create a `.env` file in the root directory and add the necessary environment variables. You can use the provided `.env` file as a template.
```
PORT=3000
DB_CONN_STRING="your_mongodb_connection_string"
DB_NAME="irish-computer-land"
```

### Running the Application

To run the application in development mode with auto-reloading:
```bash
npm run dev
```

To build and run the production version:
```bash
npm start
```
The `start` command will automatically build the project first, as defined in the `prestart` script in `package.json`. The server will be available at `http://localhost:3000`.

## Project Structure
```
irish-computer-land/
├── src/
│   ├── app.ts
│   ├── index.ts
│   ├── bussines-rules/
│   │   ├── computer-schema.ts
│   │   └── user-schema.ts
│   ├── controllers/
│   │   ├── computers-controller.ts
│   │   └── users-controller.ts
│   ├── db-context/
│   │   └── database-context.ts
│   ├── models/
│   │   ├── cart.ts
│   │   ├── computer.ts
│   │   └── user.ts
│   ├── routes/
│   │   ├── computers-routes.ts
│   │   └── users-routes.ts
│   ├── services/
│   │   ├── computers-service.ts
│   │   └── users-service.ts
│   └── tests/
│       ├── computers-test.http
│       └── user-tests.http
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```