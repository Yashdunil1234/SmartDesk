
# SmartDesk - Ticket Management System

SmartDesk is a full-stack ticket management system developed using Spring Boot, React.js, and PostgreSQL.

The application helps employees raise support tickets, administrators manage tickets and users, and agents handle tickets assigned to them.

## Features

### Authentication and Authorization
- User login with JWT authentication.
- Role-based access control.
- Three roles: Admin, Agent, and Employee.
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
- Update ticket status.
- Update ticket priority.

## Technologies Used

### Backend
- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Maven

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Axios
- React Router

### Database
- PostgreSQL

## Project Structure

```text
smartdesk/
│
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
├── .gitignore
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Prerequisites

Install the following before running the project:

- Java JDK 21
- Node.js and npm
- PostgreSQL
- IntelliJ IDEA or another Java IDE
- Git

## Backend Setup

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Navigate to the project directory:

```bash
cd smartdesk
```

3. Create a PostgreSQL database:

```sql
CREATE DATABASE smartdesk_db;
```

4. Configure your database credentials in:

`src/main/resources/application.properties`

Example configuration:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/smartdesk_db
spring.datasource.username=YOUR_DATABASE_USERNAME
spring.datasource.password=YOUR_DATABASE_PASSWORD
```

Configure the JWT secret using the environment variable expected by the application:

```text
JWT_SECRET=YOUR_SECURE_SECRET
```

5. Run the Spring Boot application:

Windows:

```bash
mvnw.cmd spring-boot:run
```

The backend runs on:

```text
http://localhost:8081
```

## Frontend Setup

1. Open a new terminal.

2. Navigate to the frontend directory:

```bash
cd frontend
```

3. Install dependencies:

```bash
npm install
```

4. Start the React application:

```bash
npm run dev
```

The frontend runs on the Vite development URL, usually:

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

GitHub: [Yashdunil1234](https://github.com/Yashdunil1234)

LinkedIn: [Yash Ulekar](https://linkedin.com/in/yash-ulekar-4519a4371/)
