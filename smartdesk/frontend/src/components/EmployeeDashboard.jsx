
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./EmployeeDashboard.css";

function EmployeeDashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [activePage, setActivePage] = useState("tickets");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Categories
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoryError, setCategoryError] = useState("");

  // Dark mode preference
  const [theme, setTheme] = useState(
    () => localStorage.getItem("smartdesk_theme") || "light"
  );

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    categoryId: "1",
  });

  const employeeId = user.userId ?? user.id;

  // Save theme preference
  useEffect(() => {
    localStorage.setItem("smartdesk_theme", theme);
  }, [theme]);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      setCategoryError("");

      const response = await api.get("/categories");

      const categoryList = Array.isArray(response.data)
        ? response.data
        : [];

      setCategories(categoryList);

      if (categoryList.length > 0) {
        setForm((previous) => ({
          ...previous,
          categoryId: categoryList.some(
            (category) => String(category.id) === previous.categoryId
          )
            ? previous.categoryId
            : String(categoryList[0].id),
        }));
      }
    } catch (err) {
      setCategoryError(
        err.response?.data?.message ||
          "Unable to load categories. Please try again."
      );
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch employee tickets
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/tickets/user/${employeeId}`);

      setTickets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [employeeId]);

  // Ticket statistics
  const openCount = tickets.filter(
    (ticket) => ticket.status === "OPEN"
  ).length;

  const progressCount = tickets.filter(
    (ticket) => ticket.status === "IN_PROGRESS"
  ).length;

  const closedCount = tickets.filter(
    (ticket) => ticket.status === "CLOSED"
  ).length;

  // Search and filter tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        ticket.title?.toLowerCase().includes(search.toLowerCase()) ||
        String(ticket.id).includes(search);

      const matchesStatus =
        statusFilter === "ALL" || ticket.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tickets, search, statusFilter]);

  // Handle form inputs
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create ticket
  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.categoryId
    ) {
      setError("Please fill in all ticket fields.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/tickets", {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        userId: employeeId,
        categoryId: Number(form.categoryId),
      });

      setSuccess("Ticket created successfully!");

      setForm({
        title: "",
        description: "",
        priority: "MEDIUM",
        categoryId: categories.length > 0
          ? String(categories[0].id)
          : "1",
      });

      setShowForm(false);
      setActivePage("tickets");

      await fetchTickets();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create ticket."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "N/A"
      : parsed.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <div
      className={`employee-layout ${
        theme === "dark" ? "employee-dark" : ""
      }`}
    >
      {/* SIDEBAR */}
      <aside className="employee-sidebar">
        <div className="employee-brand">
          <div className="employee-brand-icon">S</div>
          <h2>SmartDesk</h2>
        </div>

        <p className="employee-menu-heading">WORKSPACE</p>

        <nav className="employee-navigation">
          <button
            className={activePage === "tickets" ? "active" : ""}
            onClick={() => {
              setActivePage("tickets");
              setShowForm(false);
            }}
          >
            <span>▤</span> My Tickets
          </button>

          <button
            className={activePage === "create" ? "active" : ""}
            onClick={() => {
              setActivePage("create");
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
          >
            <span>＋</span> Create Ticket
          </button>
        </nav>

        <div className="employee-sidebar-bottom">
          <div className="employee-user-info">
            <div className="employee-avatar">
              {user.fullName?.charAt(0)?.toUpperCase() || "E"}
            </div>

            <div>
              <strong>{user.fullName || "Employee"}</strong>
              <small>Employee</small>
            </div>
          </div>

          <button className="employee-logout" onClick={onLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="employee-main">
        {/* TOPBAR */}
        <header className="employee-topbar">
          <div>
            <h2>Employee Workspace</h2>
            <p>Welcome back, {user.fullName || "Employee"}!</p>
          </div>

          <div className="employee-topbar-actions">
            <button
              className="employee-theme-button"
              onClick={() =>
                setTheme((previous) =>
                  previous === "light" ? "dark" : "light"
                )
              }
              title="Toggle dark mode"
              type="button"
            >
              {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
            </button>

            <span className="employee-role-badge">EMPLOYEE</span>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <section className="employee-content">
          <div className="employee-page-heading">
            <div>
              <h1>
                {showForm ? "Create New Ticket" : "My Tickets"}
              </h1>

              <p>
                {showForm
                  ? "Submit a support request to the team."
                  : "View and track your submitted support requests."}
              </p>
            </div>

            {!showForm && (
              <button
                className="employee-primary-button"
                onClick={() => {
                  setShowForm(true);
                  setActivePage("create");
                  setError("");
                  setSuccess("");
                }}
              >
                + Create Ticket
              </button>
            )}
          </div>

          {error && (
            <div className="employee-alert error">{error}</div>
          )}

          {success && (
            <div className="employee-alert success">{success}</div>
          )}

          {/* CREATE TICKET FORM */}
          {showForm ? (
            <form
              className="employee-form-card"
              onSubmit={handleCreateTicket}
            >
              <h2>Ticket Information</h2>

              <label htmlFor="ticket-title">Ticket Title</label>

              <input
                id="ticket-title"
                name="title"
                value={form.title}
                onChange={handleFormChange}
                placeholder="Enter your issue title"
                maxLength={150}
                required
              />

              <label htmlFor="ticket-description">
                Description
              </label>

              <textarea
                id="ticket-description"
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Explain your issue in detail"
                rows={5}
                required
              />

              <div className="employee-form-row">
                <div>
                  <label htmlFor="ticket-priority">Priority</label>

                  <select
                    id="ticket-priority"
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ticket-category">
                    Category
                  </label>

                  <select
                    id="ticket-category"
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleFormChange}
                    disabled={categoriesLoading || categories.length === 0}
                    required
                  >
                    {categoriesLoading ? (
                      <option value="">Loading categories...</option>
                    ) : categories.length === 0 ? (
                      <option value="">No categories available</option>
                    ) : (
                      categories.map((category) => (
                        <option
                          key={category.id}
                          value={String(category.id)}
                        >
                          {category.name || category.categoryName}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {categoryError && (
                <div className="employee-alert error">
                  {categoryError}
                  <button
                    type="button"
                    onClick={fetchCategories}
                    className="employee-refresh-button"
                  >
                    Retry
                  </button>
                </div>
              )}

              <p className="employee-form-note">
                Select the category that best matches your issue.
              </p>

              <div className="employee-form-actions">
                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={() => {
                    setShowForm(false);
                    setActivePage("tickets");
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-primary-button"
                  disabled={
                    submitting ||
                    categoriesLoading ||
                    categories.length === 0
                  }
                >
                  {submitting ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* STATISTICS */}
              <div className="employee-stats-grid">
                <div className="employee-stat-card">
                  <span>Total Tickets</span>
                  <h2>{loading ? "..." : tickets.length}</h2>
                </div>

                <div className="employee-stat-card">
                  <span>Open Tickets</span>
                  <h2>{loading ? "..." : openCount}</h2>
                </div>

                <div className="employee-stat-card">
                  <span>In Progress</span>
                  <h2>{loading ? "..." : progressCount}</h2>
                </div>

                <div className="employee-stat-card">
                  <span>Closed Tickets</span>
                  <h2>{loading ? "..." : closedCount}</h2>
                </div>
              </div>

              {/* TICKET TABLE */}
              <section className="employee-table-card">
                <div className="employee-table-heading">
                  <div>
                    <h2>My Support Requests</h2>
                    <p>Track the progress of your tickets.</p>
                  </div>

                  <button
                    className="employee-refresh-button"
                    onClick={fetchTickets}
                    disabled={loading}
                    type="button"
                  >
                    ↻ Refresh
                  </button>
                </div>

                {/* SEARCH AND FILTER */}
                <div className="employee-filters">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tickets..."
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                {loading ? (
                  <div className="employee-empty-state">
                    Loading your tickets...
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="employee-empty-state">
                    No tickets found.
                  </div>
                ) : (
                  <div className="employee-table-wrapper">
                    <table className="employee-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Title</th>
                          <th>Status</th>
                          <th>Priority</th>
                          <th>Created</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredTickets.map((ticket) => (
                          <tr key={ticket.id}>
                            <td>#{ticket.id}</td>
                            <td>{ticket.title}</td>

                            <td>
                              <span
                                className={`employee-status ${ticket.status?.toLowerCase()}`}
                              >
                                {ticket.status?.replaceAll("_", " ")}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`employee-priority ${ticket.priority?.toLowerCase()}`}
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
        </section>
      </main>
    </div>
  );
}

export default EmployeeDashboard;
