# RideEase – Monthly Pickup & Drop Service Platform

RideEase is a full-stack web application designed to manage subscription-based pickup and drop transportation services for students, office employees, and working professionals.

## Project overview

RideEase provides a digital platform where users can register, manage their travel preferences, select subscription plans, and access their subscription details. The project also includes administrative functionality for managing transportation assignments.

## Features

- User registration and login
- JWT-based authentication
- User profile and travel preference management
- Monthly, quarterly, and yearly subscription plans
- Subscription dashboard
- Razorpay payment integration
- Admin access for user, driver, and vehicle management

## Technology stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript, HTML, CSS | User interface |
| Node.js & Express.js | Backend and REST APIs |
| MySQL | Database |
| JWT & bcrypt | Authentication and password security |
| Razorpay | Payment integration |

## Project architecture

React frontend → Express.js REST API → MySQL database

The frontend communicates with the backend through API requests. The backend handles authentication, business logic, and database operations.

## Getting started

### Prerequisites

- Node.js and npm
- MySQL
- Git
- Visual Studio Code or another code editor

### Installation

1. Clone the repository.

   ```bash
   git clone https://github.com/YOUR_USERNAME/RideEase-Monthly-Pickup-Drop.git
   ```

2. Open the project folder and install the dependencies for the frontend and backend using `npm install` in their respective directories.

3. Create the MySQL database and required tables using the project's database schema.

4. Configure the backend environment variables for the database connection, JWT secret, and payment integration.

5. Start the backend server.

   ```bash
   node server.js
   ```

6. Start the React frontend using its configured development command.

7. Open the application in your browser and test the registration, login, subscription, and admin workflows.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend health check |
| GET | `/api/test-db` | Database connectivity |
| POST | `/api/register` | User registration |
| POST | `/api/login` | User login |
| GET | `/api/profile` | Retrieve user profile |
| GET | `/api/subscription` | Retrieve subscription details |
| GET | `/api/admin/users` | Retrieve users for admin operations |
| GET | `/api/admin/drivers` | Retrieve drivers |
| GET | `/api/admin/vehicles` | Retrieve vehicles |

Protected endpoints require authentication. Admin endpoints also require the appropriate administrator role.

## Future improvements

- Live vehicle tracking
- Driver dashboard
- Automated subscription reminders
- Improved payment verification
- Deployment and performance improvements

## Author

Pradeep Singh

BCA Graduate | Frontend Developer

Project developed as part of my web development learning and internship experience.

## Security note

Do not upload `.env` files, database passwords, JWT secrets, payment keys, or `node_modules` to GitHub. Configure these locally before running the project.
