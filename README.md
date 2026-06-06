# Prueba_js_Gutierrez

This web application easily manages cinema tickets, both as an administrator and a customer.

---

## Table of Contents

- [About](#about)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Roles & Permissions](#roles--permissions)
- [Test Credentials](#test-credentials)
- [Contributing](#contributing)

---

## About

 Prueba_js_Gutierrez is a Single Page Application built to This web application easily manages cinema tickets, both as an administrator and a customer..  
It allows users to book movies, see which movies they reserved, and remove unwanted reservations.

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | Vanilla JS + Vite                   |
| Routing     | Hash-based SPA router (custom)      |
| Backend     | json-server                         |
| Auth        | localStorage session                |
| Styles      | The project uses native Inline Styles written in Plain CSS, mounted on a color palette inspired by Tailwind CSS.        |

---

## Getting Started

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) v[NODE_VERSION] or higher
- npm v[NPM_VERSION] or higher

### Installation

1. Clone the repository:

```bash
git clone https://github.com/[YOUR_USERNAME]/[REPO_NAME].git
cd [REPO_NAME]
```

2. Install dependencies:

```bash
npm install
```

3. Start the database server (Terminal 1):

```bash
npx json-server --watch db.json --port [DB_PORT]
```

4. Start the development server (Terminal 2):

```bash
npm run dev
```

5. Open your browser at:

```
http://localhost:[VITE_PORT]
```

> NOTE: Both servers must be running at the same time.

---

## Project Structure

```
prueba_js_Gutierrez/
package.json
├── package-lock.json
├── README.md
└── src
    ├── components
    │   ├── loader.js
    │   └── navbar.js
    ├── main.js
    ├── services
    │   ├── api.js
    │   ├── auth.js
    │   ├── bookingService.js
    │   └── reservas.js
    ├── utils
    │   ├── router.js
    │   └── toast.js
    └── views
        ├── dashboard.js
        ├── login.js
        └── projects.js


---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Starts Vite development server |
| `npm run build` | Builds the app for production |
| `npx json-server --watch db.json --port [DB_PORT]` | Starts the mock API |

---

## Environment Variables

> Only needed if you move away from json-server.

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Base URL of the API | http://localhost:5173/ |

---



## Roles & Permissions

| Action | Manager | Collaborator |
|--------|---------|--------------|
| View all [RESOURCE] | Yes | No |
| View own [RESOURCE] | Yes | Yes |
| Create [RESOURCE] | Yes | No |
| Edit [RESOURCE] | Yes | No |
| Delete [RESOURCE] | Yes | No |
| Change status | Yes | Yes |

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Manager | admin@cine.com | A123456 |
| Collaborator | user1@cine.com | B123456 |

---

## Routes

| Hash | View | Access |
|------|------|--------|
| `#login` | Login page | Public |
| `#dashboard` | Main dashboard | 

---


## Jose DAvid Gutierrez




## License

This project is for educational purposes — RIWI · 2026
