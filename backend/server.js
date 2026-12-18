require('dotenv').config();
const express = require('express');
const path = require('path');
const { pool, connectDB } = require('./config/db');
const verifyToken = require('./middleware/authMiddleware');
const studentRoutes = require('./routes/studentRoutes');
const courseRoutes = require('./routes/courseRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
});
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: true, limit: '20kb' }));

// Small in-memory login throttle. For multi-instance production, use a shared store.
const loginAttempts = new Map();
app.use('/api/auth/login', (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    let entry = loginAttempts.get(key);
    if (entry && entry.blockedUntil && entry.blockedUntil <= now) {
        loginAttempts.delete(key);
        entry = null;
    }
    if (entry && entry.blockedUntil > now) {
        return res.status(429).json({ success: false, message: 'Too many login attempts. Try again in 15 minutes.' });
    }
    req.recordLoginFailure = () => {
        const current = loginAttempts.get(key) || { count: 0, blockedUntil: 0 };
        current.count += 1;
        if (current.count >= 8) current.blockedUntil = now + 15 * 60 * 1000;
        loginAttempts.set(key, current);
    };
    req.clearLoginFailures = () => loginAttempts.delete(key);
    next();
});

app.use('/api/auth', authRoutes);
app.use('/api/students', verifyToken, studentRoutes);
app.use('/api/courses', verifyToken, courseRoutes);
app.use('/api/admin', verifyToken, adminRoutes);

app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, '../frontend/login.html')));
app.use(express.static(path.join(__dirname, '../frontend'), { index: false }));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'Student Management System is running!' }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/login.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));

app.use((err, req, res, next) => {
    console.error('Request error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error.' });
});

const PORT = Number(process.env.PORT) || 5000;
async function startServer() {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        console.error('JWT_SECRET must be set in the root .env file and contain at least 32 characters.');
        process.exit(1);
    }
    try {
        await connectDB();
        await pool.query(`CREATE TABLE IF NOT EXISTS activity_logs (
            log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
            admin_id INT NULL,
            action VARCHAR(20) NOT NULL,
            entity_type VARCHAR(30) NOT NULL,
            entity_id INT NULL,
            description VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_activity_created (created_at),
            CONSTRAINT fk_activity_admin FOREIGN KEY (admin_id) REFERENCES admins(admin_id) ON DELETE SET NULL
        )`);
        app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
}
startServer();
