# PrepGo Backend – Authentication Module

The **PrepGo** Authentication module provides a secure, production-grade authentication and user synchronization backend for the PrepGo student career readiness platform.

It is built with **Node.js**, **Express**, **Firebase Authentication (Firebase Admin SDK)**, and is architected to integrate seamlessly with **MongoDB** via a modular service adapter.

---

## 1. Architecture & Authentication Flow

### Why Firebase Client + Express Server Verification?
In modern web applications, handling user credentials (passwords) directly on custom application servers introduces substantial security risks (data leaks, credential stuffing, password hashing overhead).

PrepGo utilizes **Firebase Authentication on the frontend** and **Token-Verification on the backend**:

```
+---------------------------------------------------------------------------------------+
|                                  PREPGO AUTHENTICATION FLOW                           |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|  1. Student enters Email & Password / Google Sign-in on React Frontend                |
|                                |                                                      |
|                                v                                                      |
|  2. React Client calls Firebase Client SDK (signInWithEmailAndPassword / popup)       |
|                                |                                                      |
|                                v                                                      |
|  3. Firebase validates credentials and returns a cryptographic Firebase ID Token      |
|                                |                                                      |
|                                v                                                      |
|  4. Frontend sends ID Token to PrepGo Express Backend in the Authorization header:    |
|     `Authorization: Bearer <FIREBASE_ID_TOKEN>`                                       |
|                                |                                                      |
|                                v                                                      |
|  5. Backend Middleware (`verifyFirebaseToken`) cryptographically verifies the token  |
|     using Firebase Admin SDK.                                                         |
|                                |                                                      |
|                                v                                                      |
|  6. Identity verified: Backend extracts UID, email, role, and passes request to       |
|     controller & service layers.                                                      |
|                                |                                                      |
|                                v                                                      |
|  7. `authService` synchronizes student profile into MongoDB (when DB model is added). |
+---------------------------------------------------------------------------------------+
```

### Key Security Principles Enforced:
1. **Zero Plaintext Passwords**: Passwords never enter the Express backend.
2. **Server-Side Token Verification**: The backend cryptographically validates tokens on every protected request.
3. **No Identity Forgery**: User UID, email, and role are derived strictly from the verified token—never trusted from the request body.
4. **Mass Assignment Prevention**: Strict whitelisting prevents students from escalating privileges or modifying protected fields (`role`, `uid`, `email`).
5. **Rate Limiting**: Defends endpoints against denial-of-service and brute-force attempts.
6. **Security Headers**: Powered by `Helmet` to protect against common HTTP vulnerabilities.

---

## 2. Directory Structure

```
backend/
├── src/
│   ├── config/
│   │   └── firebaseAdmin.config.js       # Safe Firebase Admin SDK v14 initialization
│   ├── controllers/
│   │   └── authController.controllers.js  # Request handlers for auth endpoints
│   ├── middleware/
│   │   ├── authRateLimiter.middleware.js # Express rate limiters (general & strict)
│   │   ├── validateAuth.middleware.js    # Payload validation & role-tamper guard
│   │   └── verifyFirebaseToken.middleware.js # Bearer ID token verification
│   ├── routes/
│   │   └── authRoutes.routes.js          # REST route definitions
│   ├── services/
│   │   └── authService.services.js       # Business logic & modular DB integration
│   └── utils/
│       └── authErrors.utils.js           # Standardized responses & Firebase error mapper
├── .env                                  # Local environment variables (Git ignored)
├── .env.example                          # Configuration template for developers
├── package.json                          # Dependencies & NPM run scripts
├── server.js                             # Express application entrypoint
└── README.md                             # Documentation & API reference
```

---

## 3. Environment Variables Configuration

Create a `.env` file in the `backend/` folder based on `.env.example`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend Client URL (For CORS whitelist)
CLIENT_URL=http://localhost:5173

# Firebase Admin SDK Credentials (Option A - Recommended)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-firebase-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----\n"

# Firebase Admin SDK Credentials (Option B - Service Account JSON File)
# FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
```

### How to Get Firebase Credentials:
1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Select your **PrepGo** Firebase project.
3. Click the gear icon (**Project settings**) at the top left.
4. Navigate to the **Service accounts** tab.
5. Click **Generate new private key** and download the JSON file.
6. Either:
   - Copy `project_id`, `client_email`, and `private_key` into `.env`.
   - OR save the JSON file in `backend/` as `serviceAccountKey.json` and set `FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json` (the file is already excluded in `.gitignore`).

---

## 4. Installation & Running the Server

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Start Development Server (with Auto-Reload)
```bash
npm run dev
```

### 3. Start Production Server
```bash
npm start
```

### 4. Health Check
Open your browser or run:
```bash
curl http://localhost:5000/
```
Expected Response:
```json
{
  "status": "success",
  "message": "PrepGo Backend API is running",
  "timestamp": "2026-11-30T17:51:54.099Z",
  "environment": "development"
}
```

---

## 5. Authentication API Reference

Base URL: `http://localhost:5000/api/auth` (also aliased at `/auth`)

| Method | Endpoint | Access | Description | Rate Limit |
|---|---|---|---|---|
| `GET` | `/` | Public | Server health check | None |
| `POST` | `/api/auth/register` | Protected (Token) | Sync newly registered user profile | 100 req / 15m |
| `POST` | `/api/auth/login` | Protected (Token) | Establish/sync user session on login | 100 req / 15m |
| `GET` | `/api/auth/me` | Protected (Token) | Get current user's profile | Standard |
| `GET` | `/api/auth/verify` | Protected (Token) | Route-guard token verification | Standard |
| `PATCH` | `/api/auth/profile` | Protected (Token) | Update student profile fields | Standard |
| `POST` | `/api/auth/logout` | Protected (Token) | Revoke Firebase refresh tokens | Standard |
| `POST` | `/api/auth/forgot-password`| Public | Initiate password reset link | Strict: 20 req / 15m |

---

## 6. Example API Requests

### 1. Register / Synchronize Profile
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/auth/register`
- **Headers**:
  ```http
  Authorization: Bearer <FIREBASE_ID_TOKEN>
  Content-Type: application/json
  ```
- **Body** *(Optional)*:
  ```json
  {
    "displayName": "Aarav Sharma",
    "photoURL": "https://example.com/avatar.png"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "success": true,
    "message": "User registered and synchronized successfully.",
    "data": {
      "user": {
        "firebaseUid": "kXj93Lm...",
        "email": "aarav@prepgo.edu",
        "displayName": "Aarav Sharma",
        "role": "student",
        "isProfileCompleted": false
      }
    }
  }
  ```

---

### 2. Login Session Sync
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/auth/login`
- **Headers**:
  ```http
  Authorization: Bearer <FIREBASE_ID_TOKEN>
  ```
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "message": "User authenticated and session established successfully.",
    "data": {
      "user": {
        "firebaseUid": "kXj93Lm...",
        "email": "aarav@prepgo.edu",
        "role": "student"
      }
    }
  }
  ```

---

### 3. Get Current User Profile
- **Method**: `GET`
- **URL**: `http://localhost:5000/api/auth/me`
- **Headers**:
  ```http
  Authorization: Bearer <FIREBASE_ID_TOKEN>
  ```
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "message": "Current authenticated user retrieved successfully.",
    "data": {
      "user": {
        "firebaseUid": "kXj93Lm...",
        "email": "aarav@prepgo.edu",
        "displayName": "Aarav Sharma",
        "role": "student",
        "skills": ["JavaScript", "React", "Node.js"],
        "targetRoles": ["Frontend Developer"],
        "college": "National Institute of Technology",
        "branch": "CSE",
        "graduationYear": 2026
      }
    }
  }
  ```

---

### 4. Update Profile
- **Method**: `PATCH`
- **URL**: `http://localhost:5000/api/auth/profile`
- **Headers**:
  ```http
  Authorization: Bearer <FIREBASE_ID_TOKEN>
  Content-Type: application/json
  ```
- **Body**:
  ```json
  {
    "bio": "Passionate software engineering student targeting campus placements.",
    "skills": ["React", "Express", "MongoDB", "Data Structures"],
    "targetRoles": ["Software Engineer", "Full Stack Developer"],
    "college": "National Institute of Technology",
    "branch": "Computer Science and Engineering",
    "graduationYear": 2026,
    "githubUrl": "https://github.com/aaravsharma",
    "linkedinUrl": "https://linkedin.com/in/aaravsharma"
  }
  ```
> **Security Notice**: Attempting to supply `role`, `uid`, or `email` returns `400 Bad Request` (`PROTECTED_FIELD_VIOLATION`).

---

### 5. Forgot Password
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/auth/forgot-password`
- **Headers**:
  ```http
  Content-Type: application/json
  ```
- **Body**:
  ```json
  {
    "email": "student@prepgo.edu"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "message": "If an account exists with this email, a password reset link has been processed."
  }
  ```

---

### 6. Logout
- **Method**: `POST`
- **URL**: `http://localhost:5000/api/auth/logout`
- **Headers**:
  ```http
  Authorization: Bearer <FIREBASE_ID_TOKEN>
  ```
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "message": "User logged out successfully. Active refresh tokens have been revoked.",
    "data": {
      "loggedOut": true,
      "uid": "kXj93Lm..."
    }
  }
  ```

---

## 7. Modular Database Integration (For the Database Teammate)

To keep team responsibilities cleanly separated, the authentication module **does not hardcode MongoDB schemas or database connection strings**.

### Integration Options for the Database Teammate:

#### Option 1: File Auto-Discovery (Zero-Config)
Create the Mongoose User model at `src/models/user.model.js` (or `User.model.js` / `User.js`). `authService.services.js` will automatically detect and use it!

#### Option 2: Programmatic Registration
If your database connection is initialized in your own loader or entrypoint, register the model with `authService`:
```javascript
const authService = require('./src/services/authService.services');
const User = require('./src/models/user.model');

// Register the model
authService.setUserModel(User);
```

### Recommended User Schema Fields for PrepGo:
```javascript
const userSchema = new mongoose.Schema({
  firebaseUid: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  displayName: { type: String, default: '' },
  photoURL: { type: String, default: '' },
  phoneNumber: { type: String, default: '' },
  role: { type: String, enum: ['student', 'admin', 'recruiter'], default: 'student' },
  bio: { type: String, default: '' },
  headline: { type: String, default: '' },
  skills: [{ type: String }],
  targetRoles: [{ type: String }],
  college: { type: String, default: '' },
  branch: { type: String, default: '' },
  graduationYear: { type: Number },
  githubUrl: { type: String, default: '' },
  linkedinUrl: { type: String, default: '' },
  portfolioUrl: { type: String, default: '' },
  isProfileCompleted: { type: Boolean, default: false }
}, { timestamps: true });
```
