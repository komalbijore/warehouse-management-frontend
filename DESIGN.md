# Warehouse Management System – Design

## Architecture

The application uses a React and TypeScript frontend with a Django REST Framework backend.

- Frontend: React, TypeScript, Tailwind CSS, React Router, Axios.
- Backend: Django, Django REST Framework.
- Authentication: JWT-based authentication.
- Database: SQLite.
- API communication: REST APIs.

## User Roles

### Admin
- View warehouse locations, pallets and shuttle status.
- Manage users and assign Auditor or Technician roles.
- Perform warehouse operations.

### Auditor
- View warehouse locations and pallet details.
- View dashboard statistics and historical occupancy.
- Cannot load or unload pallets or manage users.

### Technician
- View warehouse locations and shuttle status.
- Load and unload pallets.
- Cannot manage users or access administrative dashboard functions.

## Warehouse Layout

The warehouse uses a 5 × 5 grid with rows A–E and columns 1–5.

- A1 is the shuttle transfer point.
- The remaining 24 positions are storage locations.
- Each storage location can contain one pallet.

## Main Workflows

1. Users authenticate using their assigned credentials.
2. JWT tokens are used for authenticated API requests.
3. The frontend retrieves warehouse and shuttle information from the backend.
4. Technicians perform load and unload operations.
5. The backend validates permissions and updates warehouse records.
6. The frontend refreshes warehouse information through polling.

## Security and Validation

- Role-based access control is enforced in the frontend and backend.
- API endpoints require authentication.
- Input validation is performed before warehouse operations.
- Passwords are stored using Django password hashing.

## Trade-offs and Limitations

- The application uses periodic polling rather than WebSockets.
- SQLite is used for the current deployment.
- Persistence on free hosting infrastructure is not guaranteed across service restarts or redeployments.
- Automated browser test coverage is currently limited.