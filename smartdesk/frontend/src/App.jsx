
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Ticket,
  Users,
  Tags,
  LogOut,
  Sun,
  Moon,
  RefreshCw,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  Check,
  AlertCircle,
} from "lucide-react";

import api from "./services/api";

import AdminTickets from "./components/AdminTickets";
import AdminUsers from "./components/AdminUsers";
import AdminCategories from "./components/AdminCategories";
import AgentDashboard from "./components/AgentDashboard";
import EmployeeDashboard from "./components/EmployeeDashboard";

import "./App.css";

// =====================================
// ADMIN DASHBOARD
// =====================================

function AdminDashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState("overview");

  const [ticketStatusFilter, setTicketStatusFilter] = useState("ALL");
  const [ticketAssignmentFilter, setTicketAssignmentFilter] = useState("ALL");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState("ALL");

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("smartdesk_theme") === "dark"
  );

  useEffect(() => {
    localStorage.setItem("smartdesk_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // FETCH DASHBOARD TICKETS
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tickets");

      setTickets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load tickets. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // DASHBOARD STATISTICS
  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) => ticket.status === "OPEN"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "IN_PROGRESS"
  ).length;

  const closedTickets = tickets.filter(
    (ticket) => ticket.status === "CLOSED"
  ).length;

  const assignedTickets = tickets.filter(
    (ticket) => ticket.assignedAgentId != null
  ).length;

  const unassignedTickets = tickets.filter(
    (ticket) => ticket.assignedAgentId == null
  ).length;

  const criticalTickets = tickets.filter(
    (ticket) => ticket.priority === "CRITICAL"
  ).length;

  const highTickets = tickets.filter(
    (ticket) => ticket.priority === "HIGH"
  ).length;

  const mediumTickets = tickets.filter(
    (ticket) => ticket.priority === "MEDIUM"
  ).length;

  const lowTickets = tickets.filter(
    (ticket) => ticket.priority === "LOW"
  ).length;

  // LATEST FIVE TICKETS
  const recentTickets = [...tickets]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "N/A"
      : parsedDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  // TICKET FILTER NAVIGATION
  const openTicketsWithFilter = (status) => {
    setTicketStatusFilter(status);
    setTicketAssignmentFilter("ALL");
    setTicketPriorityFilter("ALL");
    setActivePage("tickets");
  };

  const openTicketsWithAssignmentFilter = (assignment) => {
    setTicketStatusFilter("ALL");
    setTicketAssignmentFilter(assignment);
    setTicketPriorityFilter("ALL");
    setActivePage("tickets");
  };

  const openTicketsWithPriorityFilter = (priority) => {
    setTicketStatusFilter("ALL");
    setTicketAssignmentFilter("ALL");
    setTicketPriorityFilter(priority);
    setActivePage("tickets");
  };

  const openAllTickets = () => {
    openTicketsWithFilter("ALL");
  };

  return (
    <div className={`admin-layout ${darkMode ? "dark-mode" : ""}`}>
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">S</div>
          <h2>SmartDesk</h2>
        </div>

        <div className="admin-menu-heading">WORKSPACE</div>

        <nav className="admin-navigation">
          <button
            type="button"
            className={`admin-nav-item ${
              activePage === "overview" ? "active" : ""
            }`}
            onClick={() => setActivePage("overview")}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>

          <button
            type="button"
            className={`admin-nav-item ${
              activePage === "tickets" ? "active" : ""
            }`}
            onClick={openAllTickets}
          >
            <Ticket size={18} />
            Tickets
          </button>

          <button
            type="button"
            className={`admin-nav-item ${
              activePage === "users" ? "active" : ""
            }`}
            onClick={() => setActivePage("users")}
          >
            <Users size={18} />
            Users
          </button>

          <button
            type="button"
            className={`admin-nav-item ${
              activePage === "categories" ? "active" : ""
            }`}
            onClick={() => setActivePage("categories")}
          >
            <Tags size={18} />
            Categories
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-user-info">
            <div className="admin-avatar">
              {user.fullName?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <strong>{user.fullName || "Administrator"}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout"
            onClick={onLogout}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h2>
              {activePage === "overview"
                ? "Dashboard Overview"
                : activePage === "tickets"
                  ? "Ticket Management"
                  : activePage === "users"
                    ? "User Management"
                    : activePage === "categories"
                      ? "Category Management"
                      : "Dashboard"}
            </h2>

            <p>Welcome back, {user.fullName || "Administrator"}!</p>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setDarkMode((previous) => !previous)}
            >
              {darkMode ? (
                <>
                  <Sun size={17} />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon size={17} />
                  Dark Mode
                </>
              )}
            </button>

            <div className="admin-role-badge">ADMIN</div>
          </div>
        </header>

        <section className="admin-content">
          {/* OVERVIEW PAGE */}
          {activePage === "overview" && (
            <>
              <div className="admin-page-heading">
                <div>
                  <h1>Overview</h1>
                  <p>
                    Here's what's happening with your support system.
                  </p>
                </div>

                <button
                  type="button"
                  className="overview-refresh-button"
                  onClick={fetchTickets}
                  disabled={loading}
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "spin-icon" : ""}
                  />
                  {loading ? "Loading..." : "Refresh"}
                </button>
              </div>

              {error && (
                <div className="admin-error" role="alert">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              {/* STATISTICS */}
              <div className="admin-stats-grid">
                <button
                  type="button"
                  className="admin-stat-card total-card"
                  onClick={() => openTicketsWithFilter("ALL")}
                >
                  <div className="admin-stat-top">
                    <div className="admin-stat-icon blue">
                      <Ticket size={21} />
                    </div>
                    <span className="admin-stat-arrow">
                      <ArrowUpRight size={19} />
                    </span>
                  </div>

                  <p>Total Tickets</p>
                  <h2>{loading ? "..." : totalTickets}</h2>
                  <small>All support requests</small>
                </button>

                <button
                  type="button"
                  className="admin-stat-card open-card"
                  onClick={() => openTicketsWithFilter("OPEN")}
                >
                  <div className="admin-stat-top">
                    <div className="admin-stat-icon orange">
                      <Clock3 size={21} />
                    </div>
                    <span className="admin-stat-arrow">
                      <ArrowUpRight size={19} />
                    </span>
                  </div>

                  <p>Open Tickets</p>
                  <h2>{loading ? "..." : openTickets}</h2>
                  <small>Waiting for attention</small>
                </button>

                <button
                  type="button"
                  className="admin-stat-card progress-card"
                  onClick={() => openTicketsWithFilter("IN_PROGRESS")}
                >
                  <div className="admin-stat-top">
                    <div className="admin-stat-icon purple">
                      <RefreshCw size={21} />
                    </div>
                    <span className="admin-stat-arrow">
                      <ArrowUpRight size={19} />
                    </span>
                  </div>

                  <p>In Progress</p>
                  <h2>{loading ? "..." : inProgressTickets}</h2>
                  <small>Currently being handled</small>
                </button>

                <button
                  type="button"
                  className="admin-stat-card closed-card"
                  onClick={() => openTicketsWithFilter("CLOSED")}
                >
                  <div className="admin-stat-top">
                    <div className="admin-stat-icon green">
                      <CheckCircle2 size={21} />
                    </div>
                    <span className="admin-stat-arrow">
                      <ArrowUpRight size={19} />
                    </span>
                  </div>

                  <p>Closed Tickets</p>
                  <h2>{loading ? "..." : closedTickets}</h2>
                  <small>Successfully completed</small>
                </button>
              </div>

              {/* ASSIGNMENT OVERVIEW */}
              <div className="dashboard-section-heading">
                <div>
                  <h2>Assignment Overview</h2>
                  <p>Track how support requests are assigned.</p>
                </div>
              </div>

              <div className="assignment-grid">
                <button
                  type="button"
                  className="assignment-card"
                  onClick={() =>
                    openTicketsWithAssignmentFilter("ASSIGNED")
                  }
                >
                  <div className="assignment-icon assigned-icon">
                    <Check size={20} />
                  </div>

                  <div>
                    <span>Assigned Tickets</span>
                    <h3>{loading ? "..." : assignedTickets}</h3>
                  </div>
                </button>

                <button
                  type="button"
                  className="assignment-card"
                  onClick={() =>
                    openTicketsWithAssignmentFilter("UNASSIGNED")
                  }
                >
                  <div className="assignment-icon unassigned-icon">
                    <AlertCircle size={20} />
                  </div>

                  <div>
                    <span>Unassigned Tickets</span>
                    <h3>{loading ? "..." : unassignedTickets}</h3>
                  </div>
                </button>
              </div>

              {/* PRIORITY OVERVIEW */}
              <div className="dashboard-section-heading priority-heading">
                <div>
                  <h2>Priority Overview</h2>
                  <p>Understand the urgency of support requests.</p>
                </div>
              </div>

              <div className="priority-grid">
                <button
                  type="button"
                  className="priority-card"
                  onClick={() =>
                    openTicketsWithPriorityFilter("CRITICAL")
                  }
                >
                  <span className="priority-dot critical-dot"></span>
                  <span>Critical</span>
                  <strong>{loading ? "..." : criticalTickets}</strong>
                </button>

                <button
                  type="button"
                  className="priority-card"
                  onClick={() =>
                    openTicketsWithPriorityFilter("HIGH")
                  }
                >
                  <span className="priority-dot high-dot"></span>
                  <span>High</span>
                  <strong>{loading ? "..." : highTickets}</strong>
                </button>

                <button
                  type="button"
                  className="priority-card"
                  onClick={() =>
                    openTicketsWithPriorityFilter("MEDIUM")
                  }
                >
                  <span className="priority-dot medium-dot"></span>
                  <span>Medium</span>
                  <strong>{loading ? "..." : mediumTickets}</strong>
                </button>

                <button
                  type="button"
                  className="priority-card"
                  onClick={() =>
                    openTicketsWithPriorityFilter("LOW")
                  }
                >
                  <span className="priority-dot low-dot"></span>
                  <span>Low</span>
                  <strong>{loading ? "..." : lowTickets}</strong>
                </button>
              </div>

              {/* RECENT TICKETS */}
              <section className="admin-table-section recent-tickets-section">
                <div className="admin-table-heading">
                  <div>
                    <h2>Recent Tickets</h2>
                    <p>Latest support requests in your system.</p>
                  </div>

                  <button
                    type="button"
                    className="view-all-button"
                    onClick={openAllTickets}
                  >
                    View All Tickets
                    <ArrowUpRight size={17} />
                  </button>
                </div>

                {loading ? (
                  <div className="admin-empty-state">
                    Loading tickets...
                  </div>
                ) : tickets.length === 0 ? (
                  <div className="admin-empty-state">
                    No tickets available.
                  </div>
                ) : (
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Ticket Title</th>
                          <th>Status</th>
                          <th>Priority</th>
                          <th>Created Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentTickets.map((ticket) => (
                          <tr key={ticket.id}>
                            <td>#{ticket.id}</td>
                            <td>{ticket.title}</td>

                            <td>
                              <span
                                className={`admin-status ${ticket.status?.toLowerCase()}`}
                              >
                                {ticket.status?.replaceAll("_", " ")}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`priority-label ${ticket.priority?.toLowerCase()}`}
                              >
                                {ticket.priority}
                              </span>
                            </td>

                            <td>{formatDate(ticket.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {/* TICKETS PAGE */}
          {activePage === "tickets" && (
            <AdminTickets
              initialStatusFilter={ticketStatusFilter}
              initialAssignmentFilter={ticketAssignmentFilter}
              initialPriorityFilter={ticketPriorityFilter}
            />
          )}

          {/* USERS PAGE */}
          {activePage === "users" && <AdminUsers />}

          {/* CATEGORIES PAGE */}
          {activePage === "categories" && <AdminCategories />}
        </section>
      </main>
    </div>
  );
}

// =====================================
// MAIN APP
// =====================================

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem("smartdesk_user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      sessionStorage.removeItem("smartdesk_user");
      sessionStorage.removeItem("smartdesk_token");
      return null;
    }
  });

  // LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const data = response.data;

      const token = data?.token ?? data?.accessToken;
      const account = data?.user ?? data;

      if (!token) {
        setError(
          "Login response did not contain an authentication token."
        );
        return;
      }

      const userData = {
        userId: account.userId ?? account.id,
        fullName: account.fullName ?? account.name ?? "",
        email: account.email ?? email.trim(),
        role: account.role?.toUpperCase(),
      };

      if (!userData.role) {
        setError("Login response did not contain the user's role.");
        return;
      }

      sessionStorage.setItem("smartdesk_token", token);

      sessionStorage.setItem(
        "smartdesk_user",
        JSON.stringify(userData)
      );

      setUser(userData);
      setPassword("");
      setShowPassword(false);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response?.data) {
        const message = err.response.data;

        setError(
          typeof message === "string"
            ? message
            : message.message || "Login failed. Please try again."
        );
      } else {
        setError(
          "Unable to connect to the server. Check whether Spring Boot is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem("smartdesk_token");
    sessionStorage.removeItem("smartdesk_user");

    setUser(null);
    setEmail("");
    setPassword("");
    setError("");
    setShowPassword(false);
  };

  // ADMIN DASHBOARD
  if (user?.role === "ADMIN") {
    return (
      <AdminDashboard user={user} onLogout={handleLogout} />
    );
  }

  // AGENT DASHBOARD
  if (user?.role === "AGENT") {
    return (
      <AgentDashboard user={user} onLogout={handleLogout} />
    );
  }

  // EMPLOYEE DASHBOARD
  if (user?.role === "EMPLOYEE") {
    return (
      <EmployeeDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  // UNKNOWN ROLE
  if (user) {
    return (
      <div className="login-container">
        <section className="login-right" style={{ width: "100%" }}>
          <div className="login-card">
            <div className="login-heading">
              <h1>Account role not supported</h1>
              <p>Please contact your administrator.</p>
            </div>

            <button
              type="button"
              className="login-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </section>
      </div>
    );
  }

  // LOGIN PAGE
  return (
    <div className="login-container">
      <section className="login-left">
        <div className="brand">
          <div className="brand-icon">S</div>
          <h2>SmartDesk</h2>
        </div>

        <div className="left-content">
          <span className="welcome-tag">
            SMART SUPPORT PLATFORM
          </span>

          <h1>
            Manage support.
            <br />
            Simplify work.
          </h1>

          <p>
            A smarter way to manage tickets, support teams
            and employee requests in one place.
          </p>

          <div className="feature-list">
            <div>✓ Centralized ticket management</div>
            <div>✓ Real-time ticket tracking</div>
            <div>✓ Organized team collaboration</div>
          </div>
        </div>

        <div className="left-footer">
          © 2026 SmartDesk. All rights reserved.
        </div>
      </section>

      <section className="login-right">
        <div className="login-card">
          <div className="mobile-brand">
            <div className="brand-icon">S</div>
            <h2>SmartDesk</h2>
          </div>

          <div className="login-heading">
            <span className="login-subtitle">
              WELCOME BACK
            </span>

            <h1>Sign in to your account</h1>

            <p>
              Enter your credentials to access your workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  disabled={loading}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-bottom">
            <p>
              Secure access to your SmartDesk workspace.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default App;
