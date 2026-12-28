# SmartDesk – Ticket Management System

SmartDesk is a full-stack ticket management system built using **Spring Boot, React.js, and PostgreSQL**.

It provides a centralized platform where employees can raise support tickets, administrators can manage tickets and users, and agents can handle tickets assigned to them.

## Screenshots

### Login Page
![SmartDesk Login](docs/screenshots/login-page.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Admin Tickets
![Admin Tickets](docs/screenshots/admin-tickets.png)

### Agent Dashboard
![Agent Dashboard](docs/screenshots/agent-dashboard.png)

### Employee Dashboard
![Employee Dashboard](docs/screenshots/employee-dashboard.png)

## Features

### Authentication and Authorization
- JWT-based user authentication.
- Role-based access control.
- Three user roles: Admin, Agent, and Employee.
- Protected APIs based on user roles.

### Employee
- Create support tickets.
- View submitted tickets.
- Track ticket status and priority.
- Select categories while creating tickets.

### Admin
- View and manage all tickets.
- Assign tickets to agents.
- Update ticket status and priority.
- Manage users.
- Enable or disable user accounts.
- Create and manage ticket categories.
- View dashboard statistics.

### Agent
- View assigned tickets.
- Search and filter assigned tickets.
- View ticket details.
- Update ticket status and priority.

## Technologies Used

| Category | Technologies |
|---|---|
| Backend | Java 21, Spring Boot, Spring Security |
| ORM | Spring Data JPA, Hibernate |
| Authentication | JWT |
| Frontend | React.js, JavaScript, HTML, CSS |
| Frontend Libraries | Axios, React Router |
| Database | PostgreSQL |
| Build Tool | Maven |
| Frontend Tool | Vite |

## Project Structure

```text
smartdesk/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/yash/smartdesk/
│       └── resources/
│
├── docs/
│   └── screenshots/
│       ├── admin-dashboard.png
│       ├── admin-tickets.png
│       ├── agent-dashboard.png
│       ├── employee-dashboard.png
│       └── login-page.png
│
├── mvnw
├── mvnw.cmd
├── pom.xml
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Java JDK 21
- Node.js and npm
- PostgreSQL
- Git
- IntelliJ IDEA or another suitable IDE

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd smartdesk
```

### 2. Create PostgreSQL Database

Open PostgreSQL and execute:

```sql
CREATE DATABASE smartdesk_db;
```

### 3. Configure Environment Variables

Configure the following environment variables before starting the backend:

```text
DB_URL=jdbc:postgresql://localhost:5432/smartdesk_db
DB_USERNAME=YOUR_DATABASE_USERNAME
DB_PASSWORD=YOUR_DATABASE_PASSWORD
JWT_SECRET=YOUR_SECURE_JWT_SECRET
```

Use your own database credentials and a secure JWT secret. Never commit actual credentials to GitHub.

### 4. Start the Backend

From the root project directory, open a terminal and run:

**Windows PowerShell:**

```powershell
.\mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8081
```

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | User login |
| GET | `/api/tickets` | View all tickets (Admin) |
| POST | `/api/tickets` | Create ticket |
| GET | `/api/tickets/{id}` | Get ticket details |
| GET | `/api/tickets/user/{userId}` | Employee tickets |
| GET | `/api/tickets/agent/{agentId}` | Agent assigned tickets |
| PUT | `/api/tickets/{ticketId}/status` | Update ticket status |
| PUT | `/api/tickets/{ticketId}/priority` | Update ticket priority |
| PUT | `/api/tickets/{ticketId}/assign/{agentId}` | Assign ticket |
| DELETE | `/api/tickets/{id}` | Delete ticket (Admin) |

## Security

- JWT-based authentication.
- Role-based authorization.
- Employees can access their own tickets.
- Agents can access tickets assigned to them.
- Admins can manage tickets and users.
- Unauthorized requests are restricted by backend security rules.

## Future Improvements

- Email notifications.
- Ticket comments and conversation history.
- File attachments.
- Ticket activity history.
- Dashboard analytics improvements.

## Author

**Yash Sunil Ulekar**

Information Technology Student

- GitHub: [Yash Ulekar](https://github.com/Yashdunil1234)
- LinkedIn: [Yash Ulekar](https://linkedin.com/in/yash-ulekar-4519a4371/)