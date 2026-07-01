import { useRef, useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCollaboration } from '../hooks/useCollaboration';

export default function EditorPage() {
  const { id } = useParams();
  const textareaRef = useRef(null);
  const debounceRef = useRef(null);

  const userName = localStorage.getItem('userName') || 'Anonymous';

  const {
    content,
    setContent,
    title,
    setTitle,
    activeUsers,
    connected,
    emitContentChange,
    emitTitleChange,
    emitCursorMove,
  } = useCollaboration(id, userName);

  const [localTitle, setLocalTitle] = useState(title);
  const titleDebounceRef = useRef(null);

  useEffect(() => {
    setLocalTitle(title);
  }, [title]);

  const handleContentChange = useCallback(
    (e) => {
      const newContent = e.target.value;
      setContent(newContent);

      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        emitContentChange(newContent);
      }, 150);
    },
    [setContent, emitContentChange]
  );

  const handleTitleChange = useCallback(
    (e) => {
      const newTitle = e.target.value;
      setLocalTitle(newTitle);
      setTitle(newTitle);

      clearTimeout(titleDebounceRef.current);
      titleDebounceRef.current = setTimeout(() => {
        emitTitleChange(newTitle);
      }, 300);
    },
    [setTitle, emitTitleChange]
  );

  const handleCursorMove = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    emitCursorMove({
      selectionStart: textarea.selectionStart,
      selectionEnd: textarea.selectionEnd,
    });
  }, [emitCursorMove]);

  return (
    <div className="page editor-page">
      <header className="editor-header">
        <Link to="/" className="back-link">← Home</Link>

        <input
          className="title-input"
          type="text"
          value={localTitle}
          onChange={handleTitleChange}
          placeholder="Untitled Document"
        />

        <div className="header-right">
          <div className="presence">
            {activeUsers.map((user) => (
              <span
                key={user.userId}
                className="user-badge"
                style={{ backgroundColor: user.color }}
                title={user.name}
              >
                {user.name.charAt(0).toUpperCase()}
              </span>
            ))}
            {activeUsers.length > 0 && (
              <span className="user-count">
                {activeUsers.length} online
              </span>
            )}
          </div>

          <span className={`status-dot ${connected ? 'connected' : 'disconnected'}`}
            title={connected ? 'Connected' : 'Disconnected'}
          />
        </div>
      </header>

      <div className="editor-body">
        <textarea
          ref={textareaRef}
          className="editor-textarea"
          value={content}
          onChange={handleContentChange}
          onSelect={handleCursorMove}
          onKeyUp={handleCursorMove}
          onClick={handleCursorMove}
          placeholder="Start typing... Changes sync in real-time with all collaborators."
          spellCheck
        />
      </div>

      <footer className="editor-footer">
        <span className="muted">
          {content.length} characters · Real-time sync enabled
        </span>
        <span className="muted">Document ID: {id}</span>
      </footer>
    </div>
  );
}
