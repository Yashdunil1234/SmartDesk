
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./AdminUsers.css";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
  });

  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");

      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.enabled).length;
  const disabledUsers = users.filter((u) => !u.enabled).length;
  const agentUsers = users.filter((u) => u.role === "AGENT").length;
  const employeeUsers = users.filter((u) => u.role === "EMPLOYEE").length;

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        user.fullName?.toLowerCase().includes(searchValue) ||
        user.email?.toLowerCase().includes(searchValue) ||
        String(user.id).includes(searchValue);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.enabled) ||
        (statusFilter === "DISABLED" && !user.enabled);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (typeof data === "string") return data;
    return data?.message || fallback;
  };

  const openCreateForm = () => {
    setEditingUser(null);
    setFormData({
      fullName: "",
      email: "",
      password: "",
      role: "EMPLOYEE",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (user) => {
    setEditingUser(user);
    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      password: "",
      role: user.role || "EMPLOYEE",
    });
    setSelectedUser(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingUser(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.role
    ) {
      setError("Please complete all fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: formData.role,
    };

    try {
      setSaving(true);

      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);
        setSuccess("User updated successfully.");
      } else {
        await api.post("/users", payload);
        setSuccess("User created successfully.");
      }

      setShowForm(false);
      setEditingUser(null);
      await fetchUsers();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to save user. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const action = user.enabled ? "disable" : "enable";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.fullName}'s account?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/users/${user.id}/enabled`,
        null,
        { params: { enabled: !user.enabled } }
      );

      setSuccess(
        `${user.fullName}'s account has been ${action}d successfully.`
      );

      await fetchUsers();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update account status.")
      );
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${user.fullName}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/users/${user.id}`);

      setSuccess("User deleted successfully.");
      setSelectedUser(null);
      await fetchUsers();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to delete user. The account may be linked to existing records."
        )
      );
    }
  };

  return (
    <div className="users-page">

      <div className="users-page-heading">
        <div>
          <span className="users-eyebrow">WORKSPACE / USERS</span>
          <h1>User Management</h1>
          <p>Manage accounts, roles and access to your SmartDesk workspace.</p>
        </div>

        <div className="users-heading-actions">
          <button
            type="button"
            className="users-refresh-button"
            onClick={fetchUsers}
            disabled={loading}
          >
            ↻ Refresh
          </button>

          <button
            type="button"
            className="users-add-button"
            onClick={openCreateForm}
          >
            + Add New User
          </button>
        </div>
      </div>

      {error && (
        <div className="users-alert users-alert-error" role="alert">
          {error}
          <button type="button" onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="users-alert users-alert-success" role="status">
          {success}
          <button type="button" onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      <div className="users-stats-grid">

        <div className="users-stat-card">
          <div className="users-stat-icon users-stat-blue">♙</div>
          <div>
            <span>Total Users</span>
            <h2>{loading ? "..." : totalUsers}</h2>
            <small>All registered accounts</small>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon users-stat-green">✓</div>
          <div>
            <span>Active Users</span>
            <h2>{loading ? "..." : activeUsers}</h2>
            <small>Accounts with access</small>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon users-stat-purple">♧</div>
          <div>
            <span>Support Agents</span>
            <h2>{loading ? "..." : agentUsers}</h2>
            <small>Users with agent role</small>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon users-stat-orange">◉</div>
          <div>
            <span>Employees</span>
            <h2>{loading ? "..." : employeeUsers}</h2>
            <small>Employee accounts</small>
          </div>
        </div>

      </div>

      <section className="users-table-section">

        <div className="users-table-heading">
          <div>
            <h2>All Users</h2>
            <p>View and manage registered workspace accounts.</p>
          </div>

          <span className="users-result-count">
            {filteredUsers.length} users found
          </span>
        </div>

        <div className="users-filter-bar">

          <div className="users-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="AGENT">Agent</option>
            <option value="EMPLOYEE">Employee</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </select>

          <button
            type="button"
            className="users-clear-button"
            onClick={() => {
              setSearch("");
              setRoleFilter("ALL");
              setStatusFilter("ALL");
            }}
          >
            Clear
          </button>

        </div>

        {loading ? (
          <div className="users-empty-state">
            <div className="users-loading-spinner"></div>
            <p>Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-empty-state">
            <div className="users-empty-icon">♙</div>
            <h3>No users found</h3>
            <p>Try changing your search or filter settings.</p>
          </div>
        ) : (

          <div className="users-table-wrapper">
            <table className="users-table">

              <thead>
                <tr>
                  <th>USER</th>
                  <th>ROLE</th>
                  <th>STATUS</th>
                  <th>JOINED DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>

                    <td>
                      <div className="users-identity">
                        <div className="users-avatar">
                          {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div>
                          <strong>{user.fullName}</strong>
                          <span>{user.email}</span>
                          <small>ID: #{user.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`users-role-badge ${user.role?.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span className={`users-status-badge ${user.enabled ? "active" : "disabled"}`}>
                        <span></span>
                        {user.enabled ? "Active" : "Disabled"}
                      </span>
                    </td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>
                      <div className="users-action-buttons">
                        <button
                          type="button"
                          className="users-action-view"
                          onClick={() => setSelectedUser(user)}
                        >
                          View
                        </button>

                        <button
                          type="button"
                          className="users-action-edit"
                          onClick={() => openEditForm(user)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="users-action-more"
                          onClick={() => handleToggleStatus(user)}
                          title={user.enabled ? "Disable account" : "Enable account"}
                        >
                          {user.enabled ? "Disable" : "Enable"}
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        )}

      </section>

      <div className="users-footer-note">
        Showing {filteredUsers.length} of {totalUsers} registered users.
        <span>{disabledUsers} disabled accounts</span>
      </div>

      {showForm && (
        <div className="users-modal-overlay" onMouseDown={closeForm}>
          <section
            className="users-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="users-form-title"
            onMouseDown={(e) => e.stopPropagation()}
          >

            <div className="users-modal-header">
              <div>
                <span className="users-eyebrow">USER ACCOUNT</span>
                <h2 id="users-form-title">
                  {editingUser ? "Edit User" : "Create New User"}
                </h2>
                <p>
                  {editingUser
                    ? "Update the account information below."
                    : "Add a new member to your workspace."}
                </p>
              </div>

              <button type="button" onClick={closeForm}>×</button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="users-form-group">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                  maxLength={100}
                  required
                />
              </div>

              <div className="users-form-group">
                <label htmlFor="userEmail">Email Address</label>
                <input
                  id="userEmail"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  maxLength={150}
                  required
                />
              </div>

              <div className="users-form-group">
                <label htmlFor="userPassword">
                  {editingUser ? "New Password" : "Password"}
                </label>
                <input
                  id="userPassword"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
                {editingUser && (
                  <small>
                    Your backend requires a password for every user update.
                  </small>
                )}
              </div>

              <div className="users-form-group">
                <label htmlFor="userRole">User Role</label>
                <select
                  id="userRole"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                >
                  <option value="EMPLOYEE">Employee</option>
                  <option value="AGENT">Agent</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              <div className="users-modal-actions">
                <button
                  type="button"
                  className="users-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="users-add-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingUser
                      ? "Save Changes"
                      : "Create User"}
                </button>
              </div>

            </form>

          </section>
        </div>
      )}

      {selectedUser && (
        <div
          className="users-modal-overlay"
          onMouseDown={() => setSelectedUser(null)}
        >
          <section
            className="users-modal users-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="users-details-title"
            onMouseDown={(e) => e.stopPropagation()}
          >

            <div className="users-modal-header">
              <div>
                <span className="users-eyebrow">ACCOUNT INFORMATION</span>
                <h2 id="users-details-title">User Details</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
              >
                ×
              </button>
            </div>

            <div className="users-profile-heading">
              <div className="users-profile-avatar">
                {selectedUser.fullName?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div>
                <h3>{selectedUser.fullName}</h3>
                <p>{selectedUser.email}</p>
              </div>
            </div>

            <div className="users-details-list">
              <div>
                <span>User ID</span>
                <strong>#{selectedUser.id}</strong>
              </div>

              <div>
                <span>Role</span>
                <strong>{selectedUser.role}</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong>{selectedUser.enabled ? "Active" : "Disabled"}</strong>
              </div>

              <div>
                <span>Joined Date</span>
                <strong>{formatDate(selectedUser.createdAt)}</strong>
              </div>
            </div>

            <div className="users-modal-actions">
              <button
                type="button"
                className="users-cancel-button"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="users-action-edit"
                onClick={() => openEditForm(selectedUser)}
              >
                Edit User
              </button>

              <button
                type="button"
                className="users-delete-button"
                onClick={() => handleDelete(selectedUser)}
              >
                Delete User
              </button>
            </div>

          </section>
        </div>
      )}

    </div>
  );
}

export default AdminUsers;
