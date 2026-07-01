import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDocuments, createDocument, deleteDocument } from '../api';

export default function HomePage() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || '');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    loadDocuments();
  }, []);

  async function loadDocuments() {
    try {
      const docs = await fetchDocuments();
      setDocuments(docs);
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }

  function saveUserName(name) {
    localStorage.setItem('userName', name);
    setUserName(name);
    setShowNamePrompt(false);
  }

  async function handleCreate() {
    const name = userName || 'Anonymous';
    if (!userName) saveUserName(name);

    try {
      const doc = await createDocument(newTitle || 'Untitled Document', name);
      navigate(`/doc/${doc._id}`);
    } catch {
      alert('Failed to create document. Is the server running?');
    }
  }

  async function handleDelete(id, e) {
    e.stopPropagation();
    if (!confirm('Delete this document?')) return;
    try {
      await deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d._id !== id));
    } catch {
      alert('Failed to delete document');
    }
  }

  function openDocument(id) {
    if (!userName) {
      setShowNamePrompt(true);
      return;
    }
    navigate(`/doc/${id}`);
  }

  return (
    <div className="page home-page">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">📝</span>
          <h1>CollabDocs</h1>
        </div>
        <p className="tagline">Real-time collaborative document editor</p>
      </header>

      <main className="home-main">
        <section className="user-section card">
          <label htmlFor="userName">Your name</label>
          <div className="input-row">
            <input
              id="userName"
              type="text"
              placeholder="Enter your name..."
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onBlur={() => userName && saveUserName(userName)}
            />
          </div>
        </section>

        <section className="create-section card">
          <h2>Create New Document</h2>
          <div className="input-row">
            <input
              type="text"
              placeholder="Document title (optional)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
            <button className="btn btn-primary" onClick={handleCreate}>
              + New Document
            </button>
          </div>
        </section>

        <section className="documents-section">
          <h2>Your Documents</h2>
          {loading ? (
            <p className="muted">Loading documents...</p>
          ) : documents.length === 0 ? (
            <div className="empty-state card">
              <p>No documents yet. Create your first one above!</p>
            </div>
          ) : (
            <ul className="doc-list">
              {documents.map((doc) => (
                <li key={doc._id} className="doc-item card" onClick={() => openDocument(doc._id)}>
                  <div className="doc-info">
                    <h3>{doc.title}</h3>
                    <p className="muted">
                      by {doc.createdBy} · {new Date(doc.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={(e) => handleDelete(doc._id, e)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {showNamePrompt && (
        <div className="modal-overlay">
          <div className="modal card">
            <h3>Enter your name</h3>
            <p className="muted">So others can see who is editing</p>
            <input
              type="text"
              placeholder="Your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && userName && saveUserName(userName)}
              autoFocus
            />
            <button
              className="btn btn-primary"
              disabled={!userName.trim()}
              onClick={() => saveUserName(userName.trim())}
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
