import { useState, useEffect } from "react";
import "./App.css";

function mockSaveDraft(draft) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ success: true, data: draft }), 600);
  });
}

function mockDeleteDraft(id) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ success: true, id }), 400);
  });
}

function loadFromStorage() {
  try {
    const saved = localStorage.getItem("drafts");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveToStorage(drafts) {
  localStorage.setItem("drafts", JSON.stringify(drafts));
}

export default function App() {
  const [drafts, setDrafts] = useState(loadFromStorage);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  useEffect(() => {
    saveToStorage(drafts);
  }, [drafts]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 2000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  async function handleSave() {
    if (!title.trim() && !content.trim()) {
      setMessage("⚠️  Please enter a title or content before saving.");
      return;
    }

    setLoading(true);

    const draft = {
      id: editingId ?? Date.now(),
      title: title.trim() || "Untitled Draft",
      content: content.trim(),
      updatedAt: new Date().toLocaleString(),
    };

    await mockSaveDraft(draft);

    setDrafts((prev) => {
      if (editingId) {
        return prev.map((d) => (d.id === editingId ? draft : d));
      }
      return [draft, ...prev];
    });

    setTitle("");
    setContent("");
    setEditingId(null);
    setLoading(false);
    setMessage(editingId ? "✅ Draft updated!" : "✅ Draft saved!");
  }

  function handleEdit(draft) {
    setEditingId(draft.id);
    setTitle(draft.title === "Untitled Draft" ? "" : draft.title);
    setContent(draft.content);
    setMessage("");
  }
  async function handleDelete(id) {
    setLoading(true);
    await mockDeleteDraft(id);
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    setLoading(false);
    setMessage("🗑️  Draft deleted.");
  }
  function handleCancel() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setMessage("");
  }

  return (
    <div className="app">
      <h1 className="app-title">📝 Draft Manager</h1>

      <div className="form-card">
        <h2>{editingId ? "Edit Draft" : "New Draft"}</h2>

        <input
          className="input"
          type="text"
          placeholder="Draft title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="textarea"
          placeholder="Write your draft content here..."
          rows={5}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="btn-row">
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Saving..." : editingId ? "Update Draft" : "Save Draft"}
          </button>

          {editingId && (
            <button className="btn btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>

        {/* Status message */}
        {message && <p className="status-msg">{message}</p>}
      </div>

      {/* ── Drafts List ── */}
      <div className="drafts-section">
        <h2>Saved Drafts ({drafts.length})</h2>

        {drafts.length === 0 ? (
          <p className="empty-msg">No drafts yet. Start writing above!</p>
        ) : (
          <ul className="draft-list">
            {drafts.map((draft) => (
              <li key={draft.id} className="draft-item">
                <div className="draft-info">
                  <strong className="draft-title">{draft.title}</strong>
                  <p className="draft-content">
                    {draft.content || <em>No content</em>}
                  </p>
                  <small className="draft-date">Last updated: {draft.updatedAt}</small>
                </div>

                <div className="draft-actions">
                  <button
                    className="btn btn-edit"
                    onClick={() => handleEdit(draft)}
                    disabled={loading}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDelete(draft.id)}
                    disabled={loading}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
