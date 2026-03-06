# JobPortal - Setup Guide

This guide will help you download, set up, and run the JobPortal application from start to finish.

---

## Table of Contents

1. [Downloading the Project](#1-downloading-the-project)
2. [Prerequisites](#2-prerequisites)
3. [MongoDB Setup](#3-mongodb-setup)
4. [Environment Variables](#4-environment-variables)
5. [Installing Dependencies](#5-installing-dependencies)
6. [Running the Application](#6-running-the-application)
7. [Troubleshooting](#7-troubleshooting)
8. [Quick Reference](#8-quick-reference)

---

## 1. Downloading the Project

### Option A: Download as ZIP (No Git)

1. Go to your GitHub repository
2. Click the green "Code" button
3. Click "Download ZIP"
4. Extract the ZIP file to your desired location
5. Open the extracted folder in your code editor (VS Code)

### Option B: Clone with Git

If you have Git installed, open terminal/command prompt and run:

```bash
git clone https://github.com/your-username/JobPortal.git
cd JobPortal
```

### Project Structure After Download

```
JobPortal/
├── index.html
├── script.js
├── style.css
├── README.md
├── SETUP.md (this file)
└── backend/
    ├── package.json
    ├── package-lock.json
    ├── server.js
    ├── models/
    │   ├── User.js
    │   └── Job.js
    └── routes/
        ├── auth.js
        └── jobs.js
```

---

## 2. Prerequisites

Before running the project, ensure you have the following installed:

### Required Software

| Software | Version | Download Link |
|----------|---------|---------------|
| Node.js | v14 or higher | [nodejs.org](https://nodejs.org) |
| npm | Comes with Node.js | Included |
| MongoDB | Latest | [mongodb.com](https://www.mongodb.com/try/download/community) OR use MongoDB Atlas (cloud) |

### Verify Installation

Open terminal/command prompt and verify:

```bash
# Check Node.js
node --version
# Expected: v14.x.x or higher

# Check npm
npm --version
# Expected: 6.x.x or higher
```

---

## 3. MongoDB Setup

You have two options for MongoDB:

### Option A: MongoDB Atlas (Cloud - Recommended)

1. **Create Account**
   - Go to [mongodb.com](https://www.mongodb.com/cloud/atlas/register)
   - Sign up for a free account

2. **Create Cluster**
   - Click "Create a Cluster"
   - Select "Free" tier (M0)
   - Choose your preferred cloud provider and region
   - Click "Create Cluster" (may take 1-3 minutes)

3. **Create Database User**
   - Go to "Database Access" in left menu
   - Click "Add New Database User"
   - Create username and password (remember these!)
   - Select "Read and Write to any database"
   - Click "Add User"

4. **Network Access**
   - Go to "Network Access" in left menu
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Clusters" in left menu
   - Click "Connect" button on your cluster
   - Select "Connect your application"
   - Copy the connection string
   - It will look like:
     ```
     mongodb+srv://username:password@cluster.mongodb.net/jobportal?retryWrites=true&w=majority
     ```

### Option B: Local MongoDB

1. **Download MongoDB**
   - Go to [MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - Download for your OS (Windows/Mac/Linux)
   - Run the installer

2. **Start MongoDB**
   ```bash
   # Windows (command prompt as Administrator)
   mongod

   # Mac (Terminal)
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod
   ```

3. **Connection String for Local**
   ```
   mongodb://localhost:27017/jobportal
   ```

---

## 4. Environment Variables

You need to create a `.env` file in the backend folder.

### Step-by-Step:

1. Navigate to the `backend` folder:
   ```
   JobPortal/backend/
   ```

2. Create a new file named `.env` (note the dot at the beginning)

3. Add the following content:

```env
# Server Configuration
PORT=5000

# MongoDB Connection String
# Use your connection string from Step 3
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/jobportal?retryWrites=true&w=majority

# OR for local MongoDB:
# MONGO_URI=mongodb://localhost:27017/jobportal

# JWT Secret Key (for authentication)
# Generate a random string or use this example
JWT_SECRET=my-super-secret-jwt-key-change-in-production
```

### Important: Replace Credentials

| Placeholder | Replace With |
|-------------|--------------|
| `username` | Your MongoDB database username |
| `password` | Your MongoDB database password |
| `cluster.mongodb.net` | Your actual cluster address |

### Example .env File

```env
PORT=5000
MONGO_URI=mongodb+srv://johndoe:MyPassword123@cluster0.abcde.mongodb.net/jobportal?retryWrites=true&w=majority
JWT_SECRET=9f8e7d6c5b4a3210987654321abcdef
```

### Security Notes

- Never share your `.env` file publicly
- Add `.env` to your `.gitignore` file
- Use different secrets for production
- The `.env` file is already in `.gitignore` in this project

---

## 5. Installing Dependencies

### Step 1: Open Terminal

Navigate to the backend folder:

```bash
# Windows
cd c:\Users\YourName\Desktop\Web Development\Projects\Job\backend

# Mac/Linux
cd ~/Desktop/Web Development/Projects/Job/backend
```

### Step 2: Install npm Packages

```bash
npm install
```

This will install all required packages:
- express
- mongoose
- cors
- dotenv
- jsonwebtoken
- bcryptjs

### Expected Output

```
added 145 packages in 10s
```

---

## 6. Running the Application

### Start the Backend Server

```bash
# Make sure you're in the backend folder
cd backend

# Start the server
npm start
```

**Expected Output:**
```
> backend@1.0.0 start
> node server.js

Server running on port 5000
MongoDB connected
```

If you see this, the backend is running successfully!

### Run the Frontend

**Option A: VS Code Live Server (Recommended)**

1. Open `index.html` in VS Code
2. Install "Live Server" extension if not installed
3. Right-click on `index.html`
4. Select "Open with Live Server"

**Option B: Using Python**

```bash
# Open a new terminal
# Navigate to project root
cd JobPortal

# Run Python HTTP server
python -m http.server 8000
```
Then open: http://localhost:8000

**Option C: Using Node.js**

```bash
# Install http-server globally
npm install -g http-server

# Run
http-server .
```
Then open: http://localhost:8080

---

## 7. Troubleshooting

### Issue: "Cannot find module 'express'"

**Solution:**
```bash
npm install
```

### Issue: "MongoDB connection error"

**Solutions:**
1. Check your MONGO_URI in .env file
2. Verify MongoDB Atlas cluster is running
3. Check network access settings (allow 0.0.0.0/0)
4. Verify username and password are correct

### Issue: "Port 5000 already in use"

**Solution:**
- Change PORT in .env file to 5001 or another port

### Issue: "CORS error"

**Solution:**
- This is handled in the code, but ensure you're accessing through localhost

### Issue: Frontend not loading

**Solution:**
- Make sure Live Server or HTTP server is running
- Check the correct port in your browser

---

## 8. Quick Reference

### Commands Summary

```bash
# Install dependencies
cd backend
npm install

# Start backend
npm start

# Start frontend (Python)
python -m http.server 8000

# Start frontend (Node)
npx http-server
```

### URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8000 (or your Live Server port) |
| Backend API | http://localhost:5000 |

### Default Ports

| Service | Port |
|---------|------|
| Backend | 5000 |
| Frontend (Python) | 8000 |
| Frontend (Node) | 8080 |
| Frontend (Live Server) | 5500 |

---

## Testing Your Setup

Once everything is running:

1. Open http://localhost:8000 in your browser
2. Click "Register" 
3. Choose "Job Seeker" or "Recruiter"
4. Fill in the form and click Register
5. Login with your credentials
6. Start using the application!

---

## Need Help?

If you encounter any issues:

1. Check the console/terminal for error messages
2. Verify all steps above were completed
3. Check MongoDB Atlas dashboard for cluster status
4. Ensure .env file is correctly configured

---

## Next Steps After Setup

Now that your project is running:

1. **For Development:**
   - Make changes to HTML/CSS/JS files
   - Changes will auto-refresh with Live Server

2. **For Production:**
   - Use environment-specific MongoDB URI
   - Set secure JWT_SECRET
   - Enable HTTPS

---

This setup guide provides everything needed to download the project and get it running locally. For more details about the project features and architecture, see README.md.

Happy coding!
</parameter>
</create_file>
