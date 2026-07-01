# collaborative-document-editor

*COMPANY* : CODTECH IT SOLUTIONS

*NAME* : SHAIK ISHRATH

*INTERN ID* : CITS505

*DOMAIN* : FULL STACK WEB DEVELOPMENT

*DURATION*: 8 WEEKS

*MENTOR*: NEELA SANTHOSH

# Real-Time Collaborative Document Editor

## Project Description

The Real-Time Collaborative Document Editor is a full-stack web application developed to enable multiple users to create, manage, and edit documents collaboratively through a shared online environment. The project demonstrates the practical implementation of real-time communication, dynamic user interaction, database integration, and modern web development technologies.

The primary objective of this project is to provide a platform where users can work on the same document simultaneously while viewing changes in real time. Inspired by collaborative editing platforms such as Google Docs, this application focuses on seamless document management, instant synchronization, and efficient collaboration among multiple users.

The application is designed with a user-friendly interface that allows users to enter their names, create new documents, access previously created documents, and edit document content dynamically. Each document is assigned a unique identifier, enabling easy access and management. The system stores document information in a database, ensuring that all content remains available even after refreshing the page or reopening the application.

A major feature of the project is real-time synchronization. Whenever a user edits a document, the changes are transmitted instantly through WebSocket communication and reflected across connected clients without requiring a page refresh. This creates a collaborative editing environment where users can observe updates as they occur.

The application follows a modern full-stack architecture consisting of a React.js frontend, Flask backend, MongoDB database, and Socket.IO for real-time communication. React.js is used to build a responsive and interactive user interface, Flask manages server-side operations and API communication, MongoDB provides persistent storage for document data, and Socket.IO enables real-time bidirectional communication between the client and server.

## Technologies Used

### Frontend

* React.js
* HTML5
* CSS3
* JavaScript (ES6+)

### Backend

* Python
* Flask
* Flask-SocketIO

### Database

* MongoDB

### Real-Time Communication

* Socket.IO

### Development Tools & Platforms

* Cursor AI
* Visual Studio Code
* Git
* GitHub
* Node.js
* npm
* MongoDB Compass

## Key Features

### Document Creation and Management

Users can create new documents with custom titles and manage multiple documents from a centralized dashboard.

### Real-Time Collaborative Editing

Multiple users can edit the same document simultaneously. Changes are synchronized instantly across connected clients using Socket.IO.

### Dynamic User Identification

Users can enter their names before accessing documents, allowing collaborative sessions to identify participants.

### Persistent Data Storage

All document content is stored in MongoDB, ensuring that information remains available even after page refreshes or application restarts.

### Unique Document IDs

Each document is assigned a unique identifier, making it easy to access and manage collaborative sessions.

### Live Synchronization

Document updates are transmitted in real time without requiring manual refreshes, improving collaboration efficiency.

### Responsive User Interface

The application provides a clean and responsive interface that works across different screen sizes and devices.

### Document Listing and Access

Users can view previously created documents and continue editing them whenever required.

### Document Deletion

Unwanted documents can be removed directly from the dashboard, allowing efficient document management.

## Working of the Application

The application begins by allowing users to enter their names and create a new collaborative document. Once a document is created, the system generates a unique document ID and stores the document details in MongoDB.

When a user opens a document, the React frontend establishes a Socket.IO connection with the Flask backend. As users make changes to the document, those updates are transmitted through WebSockets to the server. The server then broadcasts the updated content to all connected users editing the same document.

MongoDB continuously stores document information, ensuring persistence and reliability. The integration of React, Flask, MongoDB, and Socket.IO creates a seamless collaborative editing experience that supports real-time communication and efficient document management.

## Conclusion

This project successfully demonstrates the implementation of a Real-Time Collaborative Document Editor using modern full-stack web development technologies. It combines React.js, Flask, MongoDB, and Socket.IO to deliver a dynamic and interactive collaborative platform. Through the development of this project, practical knowledge was gained in frontend development, backend integration, database management, WebSocket communication, and real-time application architecture. The project serves as an excellent example of modern collaborative web application development and highlights the importance of real-time data synchronization in contemporary software systems.

#OUTPUT

<img width="1179" height="931" alt="Image" src="https://github.com/user-attachments/assets/efd566c9-93ff-4ce5-ae5e-e9ed72b7733d" />
