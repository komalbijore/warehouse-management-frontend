# Warehouse Management System – Frontend

## 1. Overview

A web-based Warehouse Management System built using React and TypeScript. It provides an interface for managing warehouse locations, pallet operations, shuttle monitoring, and role-based user access.

The frontend communicates with a Django REST Framework backend through REST APIs.

## 2. Features

- JWT-based authentication.
- Role-based access for Admin, Auditor, and Technician.
- Interactive 5 × 5 warehouse grid (A1–E5).
- A1 designated as the transfer point; remaining 24 positions are storage locations.
- Real-time warehouse updates through 5-second polling.
- Pallet loading and unloading operations.
- Pallet details and warehouse occupancy information.
- Dashboard with occupied/free counts and seven-day occupancy history.
- Shuttle status and battery monitoring.
- Admin user management.
- Protected routes and unauthorized access handling.

## 3. Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- React Hook Form
- Zod
- Headless UI
- Recharts
- Lucide React
- Playwright

## 4. Prerequisites

- Node.js
- npm
- Django backend API

## 5. Installation

Clone the repository:

```bash
git clone https://github.com/komalbijore/warehouse-management-frontend.git
```

Navigate to the project:

```bash
cd warehouse-management-frontend
```

Install dependencies:

```bash
npm install
```

## 6. Environment Variables

Create a `.env` file in the frontend root directory.

For the deployed backend:

```env
VITE_API_URL=https://warehouse-management-backend-bdb9.onrender.com/api
```

For local development:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Do not commit environment files containing secrets.

## 7. Run Locally

Start the development server:

```bash
npm start
```

The application is available at:

http://localhost:5173

## 8. Production Build

```bash
npm run build
```

The production output is generated in the `dist` directory.

## 9. Automated Testing

Run Playwright tests:

```bash
npm test
```

The configured browser test runner uses Chromium.

## 10. User Roles and Permissions

| Role | Access |
|---|---|
| Admin | Dashboard, warehouse, pallet operations, shuttle monitoring, user management |
| Auditor | Dashboard, warehouse inspection, pallet viewing, shuttle monitoring |
| Technician | Warehouse viewing, pallet loading/unloading, shuttle monitoring |

Access restrictions are enforced by both frontend route protection and backend API permissions.

## 11. Deployment

**Hosted UI:**  
https://warehouse-management-frontend-kappa.vercel.app

**Login page:**  
https://warehouse-management-frontend-kappa.vercel.app/login

**Backend API:**  
https://warehouse-management-backend-bdb9.onrender.com/api

## 12. Source Code

**Frontend repository:**  
https://github.com/komalbijore/warehouse-management-frontend

**Backend repository:**  
https://github.com/komalbijore/warehouse-management-backend

## 13. Notes

- The frontend requires a running backend API.
- Demo accounts for Admin, Auditor, and Technician are provided separately for evaluation.
- Warehouse data refreshes periodically through API polling.
