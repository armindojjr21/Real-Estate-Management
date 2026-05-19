# Real Estate Management

A full-stack real estate management project with a Django REST backend and a React frontend.

## Project Overview

- **Backend:** Django REST Framework API with user authentication, property and unit management, payments integration, and account administration.
- **Frontend:** React app built with Vite, Material UI, and modern UI components for dashboards, forms, and reporting.

## Repository Structure

- `backend/` – Django project and apps
  - `auth-accounts/` – authentication and account-related models, views, serializers
  - `management/` – property management models, APIs, and business logic
  - `payments/` – payment-related models and views
  - `users/` – user serialization and view logic
  - `project5/` – Django project settings and URL configuration
- `frontend/my-react-app/` – React application

## Prerequisites

- Python 3.11+ (or compatible Python 3.x)
- Node.js 18+ and npm/yarn
- Git (optional)

## Backend Setup

1. Create and activate a virtual environment in the project root:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   ```
2. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Apply database migrations:
   ```bash
   cd backend
   python manage.py migrate
   ```
4. Start the Django development server:
   ```bash
   python manage.py runserver
   ```

## Frontend Setup

1. Open a new terminal and navigate to the frontend app:
   ```bash
   cd frontend/my-react-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Visit the React app in your browser at the URL shown by Vite (usually `http://localhost:5173`).

## Notes

- The frontend uses React Router, Material UI, and React Hook Form.
- The backend uses Django REST Framework, CORS headers, and JWT authentication.
- Update any environment variables or API URLs if the frontend and backend run on different hosts.

## Useful Commands

- Backend migrations: `python backend/manage.py migrate`
- Create a superuser: `python backend/manage.py createsuperuser`
- Frontend dev server: `npm run dev` from `frontend/my-react-app`
- Build frontend for production: `npm run build`

## Contact

For improvements or additional documentation, update this README with project-specific notes, API examples, and deployment instructions.
