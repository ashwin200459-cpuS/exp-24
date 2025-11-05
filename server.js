import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5001;
const SECRET = process.env.JWT_SECRET || 'supersecretkey';

// Mock users (in production, use DB)
const users = [
  { username: 'admin', password: bcrypt.hashSync('123456', 8), role: 'Admin' },
  { username: 'mod', password: bcrypt.hashSync('123456', 8), role: 'Moderator' },
  { username: 'user', password: bcrypt.hashSync('123456', 8), role: 'User' }
];

// Login route
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const found = users.find(u => u.username === username);
  if (!found) return res.status(401).json({ error: 'User not found' });

  const validPass = bcrypt.compareSync(password, found.password);
  if (!validPass) return res.status(401).json({ error: 'Invalid password' });

  const token = jwt.sign({ username: found.username, role: found.role }, SECRET, { expiresIn: '1h' });
  res.json({ message: 'Login successful', token });
});

// Middleware to verify token
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = decoded;
    next();
  });
}

// Role-based middleware
function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient role.' });
    }
    next();
  };
}

// Protected routes
app.get('/api/admin/dashboard', verifyToken, authorizeRoles('Admin'), (req, res) => {
  res.json({ message: 'Welcome Admin Dashboard', user: req.user });
});

app.get('/api/moderator/manage', verifyToken, authorizeRoles('Moderator', 'Admin'), (req, res) => {
  res.json({ message: 'Moderator management section', user: req.user });
});

app.get('/api/user/profile', verifyToken, authorizeRoles('User', 'Moderator', 'Admin'), (req, res) => {
  res.json({ message: 'User profile page', user: req.user });
});

app.listen(PORT, () => console.log(`RBAC System running on port ${PORT}`));
