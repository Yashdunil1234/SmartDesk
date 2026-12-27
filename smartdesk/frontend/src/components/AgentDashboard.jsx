
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./AgentDashboard.css";

function AgentDashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");
  const [saving, setSaving] = useState(false);

  // Dark mode preference
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("smartdesk_agent_theme") === "dark"
  );

  const agentId = user?.userId ?? user?.id;

  // Save theme preference
  useEffect(() => {
    localStorage.setItem(
      "smartdesk_agent_theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // Fetch tickets assigned to this agent
  const fetchTickets = async () => {
    if (!agentId) {
      setError("Agent ID is missing. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/tickets/agent/${agentId}`);

      setTickets(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your assigned tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [agentId]);

  // Ticket statistics
  const stats = useMemo(
    () => ({
      total: tickets.length,

      open: tickets.filter(
        (ticket) => ticket.status === "OPEN"
      ).length,

      inProgress: tickets.filter(
        (ticket) => ticket.status === "IN_PROGRESS"
      ).length,

      closed: tickets.filter(
        (ticket) => ticket.status === "CLOSED"
      ).length,

      critical: tickets.filter(
        (ticket) => ticket.priority === "CRITICAL"
      ).length,
    }),
    [tickets]
  );

  // Search and filters
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        String(ticket.id).includes(searchValue) ||
        ticket.title?.toLowerCase().includes(searchValue) ||
        ticket.description?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" ||
        ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        ticket.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Open ticket details
  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setSelectedStatus(ticket.status);
    setSelectedPriority(ticket.priority);
    setError("");
    setSuccess("");
  };

  const closeDetails = () => {
    if (saving) return;

    setSelectedTicket(null);
    setError("");
    setSuccess("");
  };

  // Update ticket status
  const handleStatusUpdate = async () => {
    if (!selectedTicket || !selectedStatus) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/tickets/${selectedTicket.id}/status`,
        { status: selectedStatus }
      );

      const updatedTicket = response.data;

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket.id === updatedTicket.id
            ? updatedTicket
            : ticket
        )
      );

      setSelectedTicket(updatedTicket);
      setSelectedStatus(updatedTicket.status);
      setSelectedPriority(updatedTicket.priority);

      setSuccess("Ticket status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update ticket status."
      );
    } finally {
      setSaving(false);
    }
  };

  // Update ticket priority
  const handlePriorityUpdate = async () => {
    if (!selectedTicket || !selectedPriority) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/tickets/${selectedTicket.id}/priority`,
        { priority: selectedPriority }
      );

      const updatedTicket = response.data;

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket.id === updatedTicket.id
            ? updatedTicket
            : ticket
        )
      );

      setSelectedTicket(updatedTicket);
      setSelectedStatus(updatedTicket.status);
      setSelectedPriority(updatedTicket.priority);

      setSuccess("Ticket priority updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update ticket priority."
      );
    } finally {
      setSaving(false);
    }
  };

  // Logout
  const handleLogout = () => {
    if (typeof onLogout === "function") {
      onLogout();
    }
  };

  return (
    <div className={`agent-dashboard ${darkMode ? "dark-mode" : ""}`}>
      {/* PAGE HEADING */}
      <div className="agent-page-heading">
        <div>
          <span className="agent-breadcrumb">
            WORKSPACE / AGENT
          </span>

          <h1>Agent Dashboard</h1>

          <p>
            Manage and resolve the support tickets assigned to you.
          </p>
        </div>

        {/* HEADER ACTIONS */}
        <div className="agent-header-actions">
          <button
            type="button"
            className="agent-refresh-btn"
            onClick={fetchTickets}
            disabled={loading}
          >
            ↻ {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="agent-theme-toggle"
            onClick={() => setDarkMode((previous) => !previous)}
          >
            {darkMode ? "☀ Light Mode" : "☾ Dark Mode"}
          </button>

          <button
            type="button"
            className="agent-logout-btn"
            onClick={handleLogout}
            disabled={typeof onLogout !== "function"}
          >
            ↪ Logout
          </button>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="agent-alert agent-alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="agent-alert agent-alert-success" role="status">
          {success}
        </div>
      )}

      {/* STATISTICS */}
      <div className="agent-stats-grid">
        <div className="agent-stat-card">
          <div className="agent-stat-icon blue">▤</div>
          <div>
            <span>Total Assigned Tickets</span>
            <h2>{loading ? "..." : stats.total}</h2>
          </div>
        </div>

        <div className="agent-stat-card">
          <div className="agent-stat-icon orange">◷</div>
          <div>
            <span>Open Tickets</span>
            <h2>{loading ? "..." : stats.open}</h2>
          </div>
        </div>

        <div className="agent-stat-card">
          <div className="agent-stat-icon purple">↻</div>
          <div>
            <span>In Progress</span>
            <h2>{loading ? "..." : stats.inProgress}</h2>
          </div>
        </div>

        <div className="agent-stat-card">
          <div className="agent-stat-icon green">✓</div>
          <div>
            <span>Closed Tickets</span>
            <h2>{loading ? "..." : stats.closed}</h2>
          </div>
        </div>
      </div>

      {/* TICKETS SECTION */}
      <section className="agent-tickets-panel">
        <div className="agent-panel-heading">
          <div>
            <h2>My Assigned Tickets</h2>
            <p>
              View and manage tickets assigned to your account.
            </p>
          </div>

          <span className="agent-ticket-count">
            {filteredTickets.length} tickets found
          </span>
        </div>

        {/* FILTERS */}
        <div className="agent-filter-bar">
          <input
            type="text"
            placeholder="Search by ticket ID, title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
              setPriorityFilter("ALL");
            }}
          >
            Clear
          </button>
        </div>

        {/* TICKET TABLE */}
        {loading ? (
          <div className="agent-empty-state">
            Loading your assigned tickets...
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="agent-empty-state">
            <div className="agent-empty-icon">▤</div>
            <h3>No tickets found</h3>
            <p>
              There are no tickets matching your current filters.
            </p>
          </div>
        ) : (
          <div className="agent-table-wrapper">
            <table className="agent-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>TICKET</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>CREATED</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>#{ticket.id}</td>

                    <td>
                      <div className="agent-ticket-title">
                        {ticket.title}
                      </div>
                      <small>
                        Category #{ticket.categoryId}
                      </small>
                    </td>

                    <td>
                      <span
                        className={`agent-priority-badge ${ticket.priority?.toLowerCase()}`}
                      >
                        {ticket.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`agent-status-badge ${ticket.status?.toLowerCase()}`}
                      >
                        {ticket.status?.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td>{formatDate(ticket.createdAt)}</td>

                    <td>
                      <button
                        type="button"
                        className="agent-view-btn"
                        onClick={() => handleViewTicket(ticket)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* TICKET DETAILS MODAL */}
      {selectedTicket && (
        <div
          className="agent-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="agent-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="agent-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="agent-modal-header">
              <div>
                <span>TICKET #{selectedTicket.id}</span>
                <h2 id="agent-modal-title">
                  {selectedTicket.title}
                </h2>
              </div>

              <button
                type="button"
                className="agent-modal-close"
                onClick={closeDetails}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <div className="agent-modal-body">
              <div className="agent-detail-field">
                <label>Description</label>
                <p>
                  {selectedTicket.description ||
                    "No description provided."}
                </p>
              </div>

              <div className="agent-detail-grid">
                <div className="agent-detail-field">
                  <label>Created By</label>
                  <p>User #{selectedTicket.createdById}</p>
                </div>

                <div className="agent-detail-field">
                  <label>Category</label>
                  <p>Category #{selectedTicket.categoryId}</p>
                </div>

                <div className="agent-detail-field">
                  <label>Created At</label>
                  <p>{formatDate(selectedTicket.createdAt)}</p>
                </div>

                <div className="agent-detail-field">
                  <label>Last Updated</label>
                  <p>{formatDate(selectedTicket.updatedAt)}</p>
                </div>
              </div>

              {/* UPDATE TICKET */}
              <div className="agent-update-section">
                <h3>Update Ticket</h3>

                <div className="agent-update-field">
                  <label htmlFor="agent-status">
                    Ticket Status
                  </label>

                  <select
                    id="agent-status"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="CLOSED">Closed</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleStatusUpdate}
                    disabled={
                      saving ||
                      selectedStatus === selectedTicket.status
                    }
                  >
                    {saving ? "Saving..." : "Update Status"}
                  </button>
                </div>

                <div className="agent-update-field">
                  <label htmlFor="agent-priority">
                    Ticket Priority
                  </label>

                  <select
                    id="agent-priority"
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value)}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>

                  <button
                    type="button"
                    onClick={handlePriorityUpdate}
                    disabled={
                      saving ||
                      selectedPriority === selectedTicket.priority
                    }
                  >
                    {saving ? "Saving..." : "Update Priority"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="agent-alert agent-alert-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="agent-alert agent-alert-success">
                  {success}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AgentDashboard;
