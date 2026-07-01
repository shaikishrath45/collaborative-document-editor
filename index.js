require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const { v4: uuidv4 } = require('uuid');
const Document = require('./models/Document');

const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/collab-editor';

const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

// In-memory presence: { documentId: { socketId: { userId, name, color, cursor } } }
const documentRooms = new Map();

const COLORS = [
  '#E53935', '#D81B60', '#8E24AA', '#5E35B1',
  '#3949AB', '#1E88E5', '#039BE5', '#00897B',
  '#43A047', '#FB8C00', '#F4511E', '#6D4C41',
];

function getColor(index) {
  return COLORS[index % COLORS.length];
}

// REST API
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Collaborative Editor API is running' });
});

app.get('/api/documents', async (_req, res) => {
  try {
    const documents = await Document.find()
      .select('title createdBy createdAt updatedAt')
      .sort({ updatedAt: -1 });
    res.json(documents);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

app.post('/api/documents', async (req, res) => {
  try {
    const { title, createdBy } = req.body;
    const doc = await Document.create({
      title: title || 'Untitled Document',
      createdBy: createdBy || 'Anonymous',
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create document' });
  }
});

app.get('/api/documents/:id', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch document' });
  }
});

app.put('/api/documents/:id', async (req, res) => {
  try {
    const { title, content } = req.body;
    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { ...(title !== undefined && { title }), ...(content !== undefined && { content }) },
      { new: true }
    );
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update document' });
  }
});

app.delete('/api/documents/:id', async (req, res) => {
  try {
    const doc = await Document.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json({ message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

// Socket.io real-time collaboration
io.on('connection', (socket) => {
  socket.on('join-document', async ({ documentId, userName }) => {
    if (!documentId) return;

    socket.join(documentId);

    if (!documentRooms.has(documentId)) {
      documentRooms.set(documentId, new Map());
    }

    const room = documentRooms.get(documentId);
    const userId = uuidv4();
    const color = getColor(room.size);

    room.set(socket.id, {
      userId,
      name: userName || 'Anonymous',
      color,
      cursor: null,
    });

    socket.data = { documentId, userId, userName: userName || 'Anonymous', color };

    try {
      const doc = await Document.findById(documentId);
      socket.emit('document-state', {
        content: doc?.content || '',
        title: doc?.title || 'Untitled Document',
      });
    } catch {
      socket.emit('document-state', { content: '', title: 'Untitled Document' });
    }

    const activeUsers = Array.from(room.values());
    io.to(documentId).emit('users-update', activeUsers);
  });

  socket.on('content-change', async ({ documentId, content }) => {
    if (!documentId || content === undefined) return;

    socket.to(documentId).emit('content-update', { content, userId: socket.data?.userId });

    try {
      await Document.findByIdAndUpdate(documentId, { content });
    } catch {
      // Silently fail — content is still synced in real-time
    }
  });

  socket.on('title-change', async ({ documentId, title }) => {
    if (!documentId || !title) return;

    socket.to(documentId).emit('title-update', { title, userId: socket.data?.userId });

    try {
      await Document.findByIdAndUpdate(documentId, { title });
    } catch {
      // Silently fail
    }
  });

  socket.on('cursor-move', ({ documentId, cursor }) => {
    if (!documentId) return;

    const room = documentRooms.get(documentId);
    if (room && room.has(socket.id)) {
      const user = room.get(socket.id);
      user.cursor = cursor;
      socket.to(documentId).emit('cursor-update', {
        userId: user.userId,
        name: user.name,
        color: user.color,
        cursor,
      });
    }
  });

  socket.on('disconnect', () => {
    const { documentId } = socket.data || {};
    if (!documentId) return;

    const room = documentRooms.get(documentId);
    if (room) {
      room.delete(socket.id);
      if (room.size === 0) {
        documentRooms.delete(documentId);
      } else {
        io.to(documentId).emit('users-update', Array.from(room.values()));
      }
    }
  });
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
