import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useCollaboration(documentId, userName) {
  const socketRef = useRef(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('Untitled Document');
  const [activeUsers, setActiveUsers] = useState([]);
  const [remoteCursors, setRemoteCursors] = useState({});
  const [connected, setConnected] = useState(false);
  const isRemoteUpdate = useRef(false);

  useEffect(() => {
    if (!documentId) return;

    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-document', { documentId, userName });
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('document-state', ({ content: docContent, title: docTitle }) => {
      isRemoteUpdate.current = true;
      setContent(docContent);
      setTitle(docTitle);
      setTimeout(() => { isRemoteUpdate.current = false; }, 0);
    });

    socket.on('content-update', ({ content: newContent }) => {
      isRemoteUpdate.current = true;
      setContent(newContent);
      setTimeout(() => { isRemoteUpdate.current = false; }, 0);
    });

    socket.on('title-update', ({ title: newTitle }) => {
      setTitle(newTitle);
    });

    socket.on('users-update', (users) => {
      setActiveUsers(users);
    });

    socket.on('cursor-update', ({ userId, name, color, cursor }) => {
      setRemoteCursors((prev) => ({
        ...prev,
        [userId]: { name, color, cursor },
      }));
    });

    return () => {
      socket.disconnect();
    };
  }, [documentId, userName]);

  const emitContentChange = (newContent) => {
    if (isRemoteUpdate.current) return;
    socketRef.current?.emit('content-change', { documentId, content: newContent });
  };

  const emitTitleChange = (newTitle) => {
    socketRef.current?.emit('title-change', { documentId, title: newTitle });
  };

  const emitCursorMove = (cursor) => {
    socketRef.current?.emit('cursor-move', { documentId, cursor });
  };

  return {
    content,
    setContent,
    title,
    setTitle,
    activeUsers,
    remoteCursors,
    connected,
    emitContentChange,
    emitTitleChange,
    emitCursorMove,
    isRemoteUpdate,
  };
}
