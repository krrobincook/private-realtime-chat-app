# 💬 Private Real-Time Group Chat App

A lightning-fast, secure, and modern real-time group chat application built with **React**, **Node.js**, and **Socket.io**. Create private rooms, invite your friends, and chat securely in real-time with an elegant UI powered by **TailwindCSS**.

---

## ✨ Features

- 🚀 **Real-Time Messaging:** Instantaneous message delivery using WebSockets (Socket.io).
- 🔐 **Secure Private Rooms:** Room creation with password protection. Only users with the credentials can join perfectly isolated conversations.
- 👑 **Room Ownership:** The creator of the room gets administrative controls, such as the ability to delete the room entirely.
- ⌨️ **Live Typing Indicators:** Real-time visibility into when users are typing (`John Doe is typing...`).
- 👥 **Active User Roster:** See exactly who is online and currently in your room.
- 🔔 **System Notifications:** Automated messages alerting the room when users join or leave.
- 🎨 **Modern, Responsive UI:** A stunning gradient design built with React and Tailwind CSS v4.

---

## 🛠️ Tech Stack

### Frontend
- **React 19:** Building user interfaces with components and React Hooks.
- **Vite:** Next Generation Frontend Tooling for near-instant development server starts.
- **TailwindCSS v4:** Utility-first CSS framework for rapid and beautiful UI development.
- **Socket.io-client:** Real-time bidirectional event-based communication.

### Backend
- **Node.js:** JavaScript runtime environment.
- **Express.js:** Fast, unopinionated, minimalist web framework.
- **Socket.io:** Server library for WebSocket connections and room management.

---

## 🚦 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd GroupChatApp
   ```

2. **Setup the Backend:**
   Open a new terminal and navigate to the backend directory.
   ```bash
   cd backend
   npm install
   ```

3. **Setup the Frontend:**
   Open another terminal and navigate to the frontend directory.
   ```bash
   cd frontend
   npm install
   ```

---

## 🏃‍♂️ Running the Application

To run the application locally, you will need to start both the backend and frontend servers simultaneously.

### 1. Start the Backend Server
```bash
cd backend
node server.js
```
*The backend server will start running on `http://localhost:4600`*

### 2. Start the Frontend Application
```bash
cd frontend
npm run dev
```
*Vite will provide a local URL (e.g., `http://localhost:5173`). Open this URL in your browser.*

---

## 📱 How to Use

1. **Create a Room:** Enter your display name, a unique room name, and a password. Click **"Create Room"**. You are now the owner of this room.
2. **Join a Room:** Provide the exact Room Name and Password created by the owner to join an existing session.
3. **Chat:** Start sending messages! You'll see real-time updates as others join, type, or leave the room.
4. **Delete Room (Owner Only):** If you created the room, you can click "Delete Room" to instantly dissolve the room and disconnect all users.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page if you want to contribute.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

This project is open-source and available under the **ISC License**.
