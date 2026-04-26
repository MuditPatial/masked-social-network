# 🎭 MaskedNet — Anonymous-First Social Network

A full-stack social platform where users interact anonymously by default.
Trust is built over time — connections unlock private chat and optional identity reveal.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ — https://nodejs.org
- **MongoDB** — either local or [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier)
- **npm** v9+

---

## ⚙️ Setup Instructions

### Step 1 — Clone / Extract the project

```bash
cd masked-social-network
```

---

### Step 2 — Backend Setup

```bash
cd backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/masked-social-network
JWT_SECRET=replace_this_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

> **MongoDB Atlas** (cloud): Replace `MONGO_URI` with your Atlas connection string, e.g.
> `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/masked-social-network`

Start the backend:

```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

✅ You should see:
```
🚀 Server running on port 5000 [development]
✅ MongoDB connected: localhost
```

---

### Step 3 — Frontend Setup

```bash
cd ../frontend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

`.env` contents (default, no change needed for local dev):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

✅ App will open at: **http://localhost:3000**

---

## 🛠 Creating an Admin Account

After signing up normally, open your MongoDB shell or Atlas UI and run:

```javascript
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { role: "admin" } }
)
```

Admins can:
- View and resolve reports
- Ban/unban users
- Delete any post

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | ❌ | Register (gets random anonymous name) |
| POST | `/api/auth/login`  | ❌ | Login → returns JWT |
| GET  | `/api/auth/me`     | ✅ | Current user info |

### Posts
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET    | `/api/posts`              | ✅ | Paginated feed (always shows anonymousName) |
| POST   | `/api/posts`              | ✅ | Create post |
| POST   | `/api/posts/:id/like`     | ✅ | Toggle like |
| POST   | `/api/posts/:id/comment`  | ✅ | Add comment |
| DELETE | `/api/posts/:id`          | ✅ | Delete (owner or admin) |

### Connections
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/connections`              | ✅ | List connections |
| GET  | `/api/connections/requests`     | ✅ | Incoming requests |
| POST | `/api/connections/request/:id`  | ✅ | Send request |
| POST | `/api/connections/accept/:id`   | ✅ | Accept request |
| POST | `/api/connections/reject/:id`   | ✅ | Reject request |

### Chat (connected users only)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/chat/conversations` | ✅ | List conversations |
| GET  | `/api/chat/:userId`       | ✅ | Get messages |
| POST | `/api/chat/:userId`       | ✅ | Send message |

### Identity Reveal
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/identity/reveal/:userId` | ✅ | Reveal real name to a connection |
| POST | `/api/identity/hide/:userId`   | ✅ | Revoke reveal |
| GET  | `/api/identity/revealed`       | ✅ | List who you've revealed to |

### Admin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST   | `/api/admin/report`            | ✅ User  | File a report |
| GET    | `/api/admin/reports`           | ✅ Admin | View pending reports |
| GET    | `/api/admin/users`             | ✅ Admin | All users |
| POST   | `/api/admin/ban/:userId`       | ✅ Admin | Ban user |
| POST   | `/api/admin/unban/:userId`     | ✅ Admin | Unban user |
| DELETE | `/api/admin/posts/:postId`     | ✅ Admin | Delete post |
| PATCH  | `/api/admin/reports/:reportId` | ✅ Admin | Resolve report |

---

## 🗂 Project Structure

```
masked-social-network/
├── backend/
│   ├── config/db.js               MongoDB connection
│   ├── controllers/               Business logic
│   │   ├── authController.js
│   │   ├── postController.js
│   │   ├── connectionController.js
│   │   ├── chatController.js
│   │   ├── identityController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js                JWT protect
│   │   ├── admin.js               Admin role guard
│   │   └── errorHandler.js        Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Chat.js
│   │   └── Report.js
│   ├── routes/                    Express routers
│   ├── utils/
│   │   ├── generateAnonymousName.js
│   │   └── generateToken.js
│   ├── server.js
│   └── .env.example
└── frontend/
    └── src/
        ├── components/
        │   ├── Navbar/
        │   ├── PostCard/
        │   ├── CreatePost/
        │   ├── CommentSection/
        │   ├── ConnectionRequestCard/
        │   └── ChatBox/
        ├── context/AuthContext.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   ├── Home.jsx
        │   ├── Profile.jsx
        │   └── Chat.jsx
        ├── services/api.js         Centralized axios
        └── App.jsx
```

---

## 🔒 Security Notes

- Passwords are hashed with **bcrypt** (12 rounds)
- JWT tokens expire in **7 days**
- Real usernames are **never** returned in posts/comments API
- Real usernames are only shown to connections where the user has opted to **reveal**
- Banned users receive a 403 on every authenticated request
- Admin endpoints are protected by both `protect` + `adminOnly` middleware

---

## 🧩 Extending the Project

- **Real-time chat**: Add Socket.IO to `server.js` and update `ChatBox.jsx`
- **Notifications**: Add a `Notification` model, emit on connection accept/message
- **Image uploads**: Add Multer + Cloudinary for post images
- **Search**: Add `GET /api/users/search?q=` route returning only anonymousName

