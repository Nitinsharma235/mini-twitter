# Mini Twitter (Full Stack Project)

## Overview
This project is a simplified version of Twitter built using the **MERN Stack (MongoDB, Express, React, Node.js)** with **JWT Authentication**, **Socket.io** for real-time updates, and **Redis** for caching.  
It allows users to **sign up, log in, post tweets, follow others, like/unlike tweets, and view real-time feed updates**.

---

## server.js (Backend Setup)

- Initializes the **Express Server** and connects to **MongoDB** using Mongoose.  
- Configures **CORS**, **JSON parsing**, and **cookie handling**.  
- Uses **JWT authentication middleware** to protect private routes.  
- Integrates **Socket.io** for real-time tweet and like updates.  
- Connects **Redis** for caching tweets and improving feed performance.  
- Mounts routes:
  - `/auth` → Authentication (login/signup/profile)
  - `/tweets` → Tweet operations (create, like, unlike, fetch)
  - `/follow` → Follow/unfollow functionality
  - `/search` → Search for users by username

---

## routes/auth.js (Authentication Routes)

- **POST `/auth/signup`**
  - Registers a new user with username, email, and hashed password.  
  - Returns a JWT token upon successful registration.

- **POST `/auth/login`**
  - Authenticates user credentials and returns a JWT token.

- **GET `/auth/me`**
  - Returns the currently logged-in user’s details using the JWT token.

- **POST `/auth/logout`**
  - Clears the user’s session or JWT token on logout.

---

## routes/tweets.js (Tweet Management)

- **POST `/tweets`**
  - Creates a new tweet (text + optional image).  
  - Stores the tweet in MongoDB and broadcasts it via WebSocket.

- **GET `/tweets/feed`**
  - Returns tweets from the logged-in user and users they follow.  
  - Uses **Redis cache** for faster data retrieval.

- **GET `/tweets/user/:username`**
  - Fetches all tweets by a specific user.

- **POST `/tweets/:id/like`**
  - Likes a tweet and updates the like count.

- **POST `/tweets/:id/unlike`**
  - Removes a user’s like from a tweet.

---

## routes/follow.js (Follow System)

- **POST `/follow/:username`**
  - Follow a user by username.

- **POST `/unfollow/:username`**
  - Unfollow a user.

- **GET `/followers/:username`**
  - Returns a list of followers for a user.

- **GET `/following/:username`**
  - Returns a list of users that the given user is following.

---

## routes/search.js (Search System)

- **GET `/search/:query`**
  - Searches users by username or partial match.  
  - Returns a list of matching user profiles.

---

## socket.js (Real-Time Communication)

- Uses **Socket.io** to handle real-time updates.  
- When a tweet is created or liked, it broadcasts instantly to connected clients.  
- Clients listen for events like `"new_tweet"` or `"tweet_liked"` and update the feed without page refresh.

---

## frontend/src (Frontend - React)

- Built using **React**, **React Query**, and **Socket.io Client**.  
- Handles authentication, tweeting, following, and real-time updates.  
- **Main Pages:**
  - `Login.js` → Handles user login.  
  - `SignUp.js` → User registration form.  
  - `Feed.js` → Displays tweets from followed users (real-time updates).  
  - `Profile.js` → Displays a user’s tweets, followers, and following list.  
  - `SearchResults.js` → Displays search results for users.  
- Stores JWT token in **localStorage** for authentication.  
- Uses **React Query** for API data caching and background refetching.  
- Integrates **Socket.io client** for live updates to feed and likes.

---

## Technologies Used

- **Frontend:** React, React Query, Socket.io Client  
- **Backend:** Node.js, Express.js, MongoDB, Redis, JWT  
- **Real-Time:** Socket.io  
- **Authentication:** JSON Web Tokens (JWT)  
- **Database:** MongoDB (via Mongoose)  
- **Caching:** Redis  

---

## Notes

- `server.js` starts the backend server, connects MongoDB and Redis, and handles WebSocket events.  
- `auth.js`, `tweets.js`, `follow.js`, and `search.js` define the RESTful APIs.  
- `socket.js` manages real-time communication for live tweet and like updates.  
- The `Feed.js` component listens for new tweet events via Socket.io and updates instantly.  
- Redis improves feed loading performance by caching frequently accessed tweets.  
- The app mimics key Twitter features — sign-up, login, tweet posting, following, liking, and real-time updates.

---
