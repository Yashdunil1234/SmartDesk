
import { useEffect, useState } from "react";
import api from "../services/api";

function AdminTickets({
  initialStatusFilter = "ALL",
  initialAssignmentFilter = "ALL",
  initialPriorityFilter = "ALL",
}) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [assignmentFilter, setAssignmentFilter] = useState(initialAssignmentFilter);
  const [priorityFilter, setPriorityFilter] = useState(initialPriorityFilter);

  const [selectedTicket, setSelectedTicket] = useState(null);

  // Ticket editing states
  const [editStatus, setEditStatus] = useState("");
  const [editPriority, setEditPriority] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPriority, setUpdatingPriority] = useState(false);

  // Assignment states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTicket, setAssignTicket] = useState(null);
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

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

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
    setAssignmentFilter(initialAssignmentFilter);
    setPriorityFilter(initialPriorityFilter);
  }, [
    initialStatusFilter,
    initialAssignmentFilter,
    initialPriorityFilter,
  ]);

  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      String(ticket.id).includes(search) ||
      ticket.title?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "ALL" || ticket.status === statusFilter;

    const matchesAssignment =
      assignmentFilter === "ALL" ||
      (assignmentFilter === "ASSIGNED" && ticket.assignedAgentId != null) ||
      (assignmentFilter === "UNASSIGNED" && ticket.assignedAgentId == null);

    const matchesPriority =
      priorityFilter === "ALL" || ticket.priority === priorityFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesAssignment &&
      matchesPriority
    );
  });

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setAssignmentFilter("ALL");
    setPriorityFilter("ALL");
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "N/A"
      : parsedDate.toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
  };

  const getResultsHeading = () => {
    if (assignmentFilter === "ASSIGNED") return "Assigned Tickets";
    if (assignmentFilter === "UNASSIGNED") return "Unassigned Tickets";

    if (priorityFilter !== "ALL") {
      return `${priorityFilter.charAt(0)}${priorityFilter
        .slice(1)
        .toLowerCase()} Priority Tickets`;
    }

    if (statusFilter !== "ALL") {
      return `${statusFilter.replaceAll("_", " ")} Tickets`;
    }

    return "All Tickets";
  };

  // Open ticket details
  const openTicketDetails = (ticket) => {
    setError("");
    setSuccess("");
    setSelectedTicket(ticket);
    setEditStatus(ticket.status || "OPEN");
    setEditPriority(ticket.priority || "LOW");
  };

  // Update ticket status
  const handleUpdateStatus = async () => {
    if (!selectedTicket || !editStatus) return;

    try {
      setUpdatingStatus(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/tickets/${selectedTicket.id}/status`,
        { status: editStatus }
      );

      const updatedTicket = response.data;

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.id === updatedTicket.id ? updatedTicket : ticket
        )
      );

      setSelectedTicket(updatedTicket);
      setEditStatus(updatedTicket.status);

      setSuccess(
        `Ticket #${updatedTicket.id} status updated successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update ticket status. Please try again."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Update ticket priority
  const handleUpdatePriority = async () => {
    if (!selectedTicket || !editPriority) return;

    try {
      setUpdatingPriority(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/tickets/${selectedTicket.id}/priority`,
        { priority: editPriority }
      );

      const updatedTicket = response.data;

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.id === updatedTicket.id ? updatedTicket : ticket
        )
      );

      setSelectedTicket(updatedTicket);
      setEditPriority(updatedTicket.priority);

      setSuccess(
        `Ticket #${updatedTicket.id} priority updated successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update ticket priority. Please try again."
      );
    } finally {
      setUpdatingPriority(false);
    }
  };

  // Open assignment popup and load users
  const openAssignModal = async (ticket) => {
    setError("");
    setSuccess("");
    setAssignTicket(ticket);
    setSelectedAgentId("");
    setShowAssignModal(true);
    setAgentsLoading(true);

    try {
      const response = await api.get("/users");
      const users = Array.isArray(response.data)
        ? response.data
        : response.data?.users || [];

      const activeAgents = users.filter(
        (user) =>
          user.role?.toUpperCase() === "AGENT" &&
          user.enabled !== false
      );

      setAgents(activeAgents);
    } catch (err) {
      setAgents([]);
      setError(
        err.response?.data?.message ||
          "Unable to load agents. Please try again."
      );
    } finally {
      setAgentsLoading(false);
    }
  };

  // Assign selected agent to ticket
  const handleAssignAgent = async () => {
    if (!assignTicket || !selectedAgentId) {
      setError("Please select an agent.");
      return;
    }

    try {
      setAssigning(true);
      setError("");
      setSuccess("");

      await api.put(
        `/tickets/${assignTicket.id}/assign/${selectedAgentId}`
      );

      const ticketId = assignTicket.id;

      setShowAssignModal(false);
      setAssignTicket(null);
      setSelectedAgentId("");

      await fetchTickets();

      setSuccess(`Ticket #${ticketId} assigned successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to assign ticket. Please try again."
      );
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="tickets-page">
      {/* PAGE HEADING */}
      <div className="tickets-page-heading">
        <div>
          <h1>Ticket Management</h1>
          <p>View and manage all support tickets.</p>
        </div>

        <button
          type="button"
          className="tickets-refresh-button"
          onClick={fetchTickets}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Tickets"}
        </button>
      </div>

      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "8px",
            background: "#dcfce7",
            color: "#166534",
          }}
        >
          {success}
        </div>
      )}

      {/* SEARCH AND FILTERS */}
      <div className="tickets-filter-section">
        <div className="tickets-search">
          <label htmlFor="ticket-search">Search Tickets</label>
          <input
            id="ticket-search"
            type="text"
            placeholder="Search by ticket ID or title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="tickets-filter">
          <label htmlFor="status-filter">Filter by Status</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        <div className="tickets-filter">
          <label htmlFor="assignment-filter">Filter by Assignment</label>
          <select
            id="assignment-filter"
            value={assignmentFilter}
            onChange={(e) => setAssignmentFilter(e.target.value)}
          >
            <option value="ALL">All Tickets</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="UNASSIGNED">Unassigned</option>
          </select>
        </div>

        <div className="tickets-filter">
          <label htmlFor="priority-filter">Filter by Priority</label>
          <select
            id="priority-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>

        <button
          type="button"
          className="tickets-reset-button"
          onClick={resetFilters}
        >
          Reset Filters
        </button>
      </div>

      {/* RESULTS HEADING */}
      <div className="tickets-results-heading">
        <h3>{getResultsHeading()}</h3>
        <span>
          Showing {filteredTickets.length} of {tickets.length} tickets
        </span>
      </div>

      {/* TICKET TABLE */}
      {loading ? (
        <div className="admin-empty-state">Loading tickets...</div>
      ) : filteredTickets.length === 0 ? (
        <div className="admin-empty-state">No matching tickets found.</div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Created By</th>
                <th>Assigned Agent</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Category</th>
                <th>Created Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>#{ticket.id}</td>
                  <td>{ticket.title}</td>
                  <td>{ticket.createdById}</td>
                  <td>{ticket.assignedAgentId ?? "Unassigned"}</td>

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

                  <td>{ticket.categoryId}</td>
                  <td>{formatDate(ticket.createdAt)}</td>

                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        className="ticket-view-button"
                        onClick={() => openTicketDetails(ticket)}
                      >
                        View Details
                      </button>

                      <button
                        type="button"
                        className="ticket-view-button"
                        onClick={() => openAssignModal(ticket)}
                      >
                        {ticket.assignedAgentId != null
                          ? "Reassign"
                          : "Assign Agent"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TICKET DETAILS AND EDIT MODAL */}
      {selectedTicket && (
        <div
          className="ticket-modal-overlay"
          onClick={() => {
            if (!updatingStatus && !updatingPriority) {
              setSelectedTicket(null);
            }
          }}
        >
          <div
            className="ticket-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ticket-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ticket-modal-header">
              <div>
                <span>Ticket #{selectedTicket.id}</span>
                <h2 id="ticket-modal-title">Ticket Details</h2>
              </div>

              <button
                type="button"
                className="ticket-modal-close"
                onClick={() => setSelectedTicket(null)}
                disabled={updatingStatus || updatingPriority}
                aria-label="Close ticket details"
              >
                ×
              </button>
            </div>

            <div className="ticket-modal-body">
              <div className="ticket-detail-item full">
                <label>Ticket Title</label>
                <p>{selectedTicket.title || "N/A"}</p>
              </div>

              <div className="ticket-detail-item full">
                <label>Description</label>
                <p className="ticket-description">
                  {selectedTicket.description || "No description provided."}
                </p>
              </div>

              <div className="ticket-detail-item">
                <label>Ticket ID</label>
                <p>#{selectedTicket.id}</p>
              </div>

              <div className="ticket-detail-item">
                <label>Created By (User ID)</label>
                <p>{selectedTicket.createdById ?? "N/A"}</p>
              </div>

              <div className="ticket-detail-item">
                <label>Assigned Agent ID</label>
                <p>{selectedTicket.assignedAgentId ?? "Unassigned"}</p>
              </div>

              <div className="ticket-detail-item">
                <label>Category ID</label>
                <p>{selectedTicket.categoryId ?? "N/A"}</p>
              </div>

              {/* EDIT STATUS */}
              <div className="ticket-detail-item">
                <label htmlFor="edit-ticket-status">Status</label>

                <select
                  id="edit-ticket-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  disabled={updatingStatus || updatingPriority}
                  style={{
                    width: "100%",
                    padding: "10px",
                    marginTop: "8px",
                    borderRadius: "8px",
                    background: "#0f172a",
                    color: "#ffffff",
                    border: "1px solid #475569",
                  }}
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="CLOSED">Closed</option>
                </select>

                <button
                  type="button"
                  onClick={handleUpdateStatus}
                  disabled={
                    updatingStatus ||
                    updatingPriority ||
                    editStatus === selectedTicket.status
                  }
                  style={{
                    marginTop: "10px",
                    padding: "9px 14px",
                    borderRadius: "7px",
                    border: "none",
                    background: "#2563eb",
                    color: "#ffffff",
                    cursor: "pointer",
                  }}
                >
                  {updatingStatus ? "Updating..." : "Update Status"}
                </button>
              </div>

              {/* EDIT PRIORITY */}
              <div className="ticket-detail-item">
                <label htmlFor="edit-ticket-priority">Priority</label>

                <select
                  id="edit-ticket-priority"
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value)}
                  disabled={updatingPriority || updatingStatus}
                  style={{
                    width: "100%",
                    padding: "10px",
                    marginTop: "8px",
                    borderRadius: "8px",
                    background: "#0f172a",
                    color: "#ffffff",
                    border: "1px solid #475569",
                  }}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>

                <button
                  type="button"
                  onClick={handleUpdatePriority}
                  disabled={
                    updatingPriority ||
                    updatingStatus ||
                    editPriority === selectedTicket.priority
                  }
                  style={{
                    marginTop: "10px",
                    padding: "9px 14px",
                    borderRadius: "7px",
                    border: "none",
                    background: "#2563eb",
                    color: "#ffffff",
                    cursor: "pointer",
                  }}
                >
                  {updatingPriority ? "Updating..." : "Update Priority"}
                </button>
              </div>

              <div className="ticket-detail-item">
                <label>Created Date</label>
                <p>{formatDate(selectedTicket.createdAt)}</p>
              </div>

              <div className="ticket-detail-item">
                <label>Last Updated</label>
                <p>{formatDate(selectedTicket.updatedAt)}</p>
              </div>
            </div>

            <div className="ticket-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                disabled={updatingStatus || updatingPriority}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN AGENT MODAL */}
      {showAssignModal && (
        <div
          className="ticket-modal-overlay"
          onClick={() => {
            if (!assigning) setShowAssignModal(false);
          }}
        >
          <div
            className="ticket-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ticket-modal-header">
              <div>
                <span>Ticket #{assignTicket?.id}</span>
                <h2 id="assign-modal-title">Assign Agent</h2>
              </div>

              <button
                type="button"
                className="ticket-modal-close"
                disabled={assigning}
                onClick={() => setShowAssignModal(false)}
                aria-label="Close assignment popup"
              >
                ×
              </button>
            </div>

            <div className="ticket-modal-body">
              <div className="ticket-detail-item full">
                <label>Ticket Title</label>
                <p>{assignTicket?.title}</p>
              </div>

              <div className="ticket-detail-item full">
                <label htmlFor="select-agent">Select Active Agent</label>

                {agentsLoading ? (
                  <p>Loading agents...</p>
                ) : agents.length === 0 ? (
                  <p>No active agents found.</p>
                ) : (
                  <select
                    id="select-agent"
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px",
                      marginTop: "10px",
                      borderRadius: "8px",
                      background: "#0f172a",
                      color: "#ffffff",
                      border: "1px solid #475569",
                    }}
                  >
                    <option value="">Choose an agent</option>
                    {agents.map((agent) => (
                      <option
                        key={agent.id ?? agent.userId}
                        value={agent.id ?? agent.userId}
                      >
                        {agent.fullName || agent.name || agent.email}
                        {" — "}
                        {agent.email}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="ticket-modal-footer">
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                disabled={assigning}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleAssignAgent}
                disabled={
                  assigning ||
                  agentsLoading ||
                  agents.length === 0 ||
                  !selectedAgentId
                }
              >
                {assigning ? "Assigning..." : "Confirm Assignment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminTickets;
