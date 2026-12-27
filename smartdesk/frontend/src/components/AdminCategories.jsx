
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./AdminCategories.css";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [saving, setSaving] = useState(false);

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.response?.data?.error ||
    err.message ||
    "Something went wrong.";

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories");
      setCategories(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const value = search.toLowerCase().trim();

    return categories.filter(
      (category) =>
        category.name?.toLowerCase().includes(value) ||
        category.description?.toLowerCase().includes(value) ||
        String(category.id).includes(value)
    );
  }, [categories, search]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setFormData({ name: "", description: "" });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/categories", {
        name: formData.name.trim(),
        description: formData.description.trim(),
      });

      setShowForm(false);
      setFormData({ name: "", description: "" });
      setSuccess("Category added successfully.");

      await fetchCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (id) => {
    try {
      setError("");

      const response = await api.get(`/categories/${id}`);
      setSelectedCategory(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/categories/${category.id}`);

      setSuccess("Category deleted successfully.");
      await fetchCategories();
    } catch (err) {
      setError(
        getErrorMessage(err) +
          " If tickets are using this category, the database may prevent deletion."
      );
    }
  };

  return (
    <div className="categories-page">
      <div className="categories-heading">
        <div>
          <div className="categories-breadcrumb">
            WORKSPACE / CATEGORIES
          </div>

          <h1>Category Management</h1>

          <p>
            Organize and manage ticket categories in your SmartDesk workspace.
          </p>
        </div>

        <div className="categories-heading-actions">
          <button
            className="category-refresh-btn"
            onClick={fetchCategories}
            disabled={loading}
          >
            ↻ Refresh
          </button>

          <button className="category-add-btn" onClick={openAddForm}>
            + Add New Category
          </button>
        </div>
      </div>

      {error && (
        <div className="category-alert category-alert-error">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="category-alert category-alert-success">
          {success}
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      <div className="category-stats">
        <div className="category-stat-card">
          <div className="category-stat-icon">▦</div>
          <div>
            <p>Total Categories</p>
            <h2>{categories.length}</h2>
            <span>Registered categories</span>
          </div>
        </div>

        <div className="category-stat-card">
          <div className="category-stat-icon purple">✓</div>
          <div>
            <p>Available Categories</p>
            <h2>{categories.length}</h2>
            <span>Categories available for tickets</span>
          </div>
        </div>
      </div>

      <div className="category-table-card">
        <div className="category-table-header">
          <div>
            <h2>All Categories</h2>
            <p>View and manage your ticket categories.</p>
          </div>

          <span className="category-count">
            {filteredCategories.length} categories found
          </span>
        </div>

        <div className="category-search-row">
          <input
            type="text"
            placeholder="⌕  Search by category name, description or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button onClick={() => setSearch("")}>Clear</button>
        </div>

        {loading ? (
          <div className="category-loading">Loading categories...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="category-empty">
            <div>▦</div>
            <h3>No categories found</h3>
            <p>
              {search
                ? "Try changing your search."
                : "Add your first category to get started."}
            </p>
          </div>
        ) : (
          <div className="category-table-wrapper">
            <table className="category-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>CATEGORY NAME</th>
                  <th>DESCRIPTION</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>#{category.id}</td>

                    <td>
                      <div className="category-name-cell">
                        <div className="category-avatar">
                          {category.name?.charAt(0).toUpperCase()}
                        </div>
                        <strong>{category.name}</strong>
                      </div>
                    </td>

                    <td>
                      {category.description || "No description"}
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          className="category-view-btn"
                          onClick={() => handleView(category.id)}
                        >
                          View
                        </button>

                        <button
                          className="category-delete-btn"
                          onClick={() => handleDelete(category)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div
          className="category-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="category-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <h2>Add New Category</h2>
                <p>Enter the details of your new category.</p>
              </div>

              <button onClick={() => setShowForm(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Category Name *</label>
              <input
                type="text"
                name="name"
                placeholder="Example: Technical Support"
                value={formData.name}
                onChange={handleInputChange}
                maxLength={100}
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                placeholder="Enter category description..."
                value={formData.description}
                onChange={handleInputChange}
                maxLength={500}
                rows={4}
              />

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="category-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCategory && (
        <div
          className="category-modal-overlay"
          onClick={() => setSelectedCategory(null)}
        >
          <div
            className="category-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <h2>Category Details</h2>
                <p>Information about this category.</p>
              </div>

              <button onClick={() => setSelectedCategory(null)}>×</button>
            </div>

            <div className="category-detail">
              <div>
                <span>Category ID</span>
                <strong>#{selectedCategory.id}</strong>
              </div>

              <div>
                <span>Category Name</span>
                <strong>{selectedCategory.name}</strong>
              </div>

              <div>
                <span>Description</span>
                <strong>
                  {selectedCategory.description || "No description available"}
                </strong>
              </div>
            </div>

            <div className="category-modal-actions">
              <button
                className="category-save-btn"
                onClick={() => setSelectedCategory(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
