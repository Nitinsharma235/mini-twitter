const express = require('express');
const connectDB = require('./db');
const authRoutes = require('./routes/auth');
const feedRoutes = require('./routes/feed');
const followRoutes = require('./routes/follow');
const searchRoutes = require('./routes/search');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const http = require('http');         
const { initSocket } = require('./socket'); 
const uploadRoutes = require('./routes/uploadRoutes');
const path = require('path');

require('dotenv').config({ override: false });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(
  cors({ origin: "*", credentials: true })
);
app.use(cookieParser());

connectDB();
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/tweets', feedRoutes);
app.use('/api/', followRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/auth', authRoutes);

app.use((req, res, next) => {
  console.log(`[API][PORT ${PORT}] ${req.method} ${req.url}`);
  next();
});

app.get('/api/test', (req, res) => {
  res.send(`Served by PORT ${process.env.PORT}`);
});

const server = http.createServer(app);

console.log(` Instance started on port ${PORT}`);

(async () => {
  try {
    await initSocket(server);
    
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error(" Failed to initialize Socket/Redis:", err);
  }
})();
