/**
 * Node.js Example for Common Project Tasks (Laravel-like)
 *
 * Prerequisites:
 * - Node.js
 * - Express.js (Web framework)
 * - Sequelize or TypeORM (ORM for migrations/models)
 * - Bull (Queue library)
 * - NodeMailer or similar (Notifications)
 * - dotenv (Env var management)
 * - Redis (for cache/queues)
 * - jsonwebtoken (API authentication)
 * - express-validator (Validation)
 * - morgan (Request logging)
 */

// ========== Basic Setup ==========
const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const morgan = require('morgan');
require('dotenv').config();

// ========== Middleware ==========
app.use(bodyParser.json());
app.use(morgan('dev'));

// Custom middleware example (auth)
function authMiddleware(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    // Verify JWT token
    const decoded = require('jsonwebtoken').verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ========== Migrations ==========
/**
 * Use Sequelize CLI or TypeORM CLI for actual migrations, but here’s a basic idea:
 * sequelize migration:generate --name create-users
 */
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize(process.env.DB_URL);

// Example migration tool
async function runMigration() {
  await sequelize.getQueryInterface().createTable('users', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, unique: true },
    password: { type: DataTypes.STRING },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  });
}

// ========== Key Generation ==========
/**
 * For application secret keys:
 * Use crypto for random string
 */
const crypto = require('crypto');
function generateAppKey() {
  return crypto.randomBytes(32).toString('hex');
}
console.log('Generated Key:', generateAppKey());

// ========== Cache ==========
/**
 * Use Redis
 */
const redis = require('redis');
const cache = redis.createClient({ url: process.env.REDIS_URL });
cache.connect();

async function cacheSet(key, value) {
  await cache.set(key, JSON.stringify(value));
}

async function cacheGet(key) {
  const value = await cache.get(key);
  return JSON.parse(value);
}

// ========== Queues & Jobs ==========
/**
 * Use Bull for queue/jobs
 */
const Bull = require('bull');
const jobQueue = new Bull('jobs', process.env.REDIS_URL);

jobQueue.process(async (job) => {
  // handle the job here
  console.log('Processing Job:', job.data);
});

// To add a job
jobQueue.add({ type: 'welcomeEmail', to: 'user@example.com' });

// ========== Notifications ==========
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({ /* SMTP options */ });

async function sendNotification(to, subject, message) {
  await transporter.sendMail({ from: 'noreply@example.com', to, subject, text: message });
}

// ========== Model ==========
const User = sequelize.define('User', {
  name: DataTypes.STRING,
  email: DataTypes.STRING,
  password: DataTypes.STRING,
});

// ========== Controller ==========
const userController = {
  async register(req, res) {
    // Validate input, create user, send response
    const user = await User.create(req.body);
    return res.status(201).json(user);
  },
  async getProfile(req, res) {
    const user = await User.findByPk(req.user.id);
    return res.json(user);
  },
};

// ========== Resources / Responses ==========
function userResource(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

app.get('/api/user', authMiddleware, async (req, res) => {
  const user = await User.findByPk(req.user.id);
  res.json(userResource(user));
});

// ========== APIs ==========
app.post('/api/register', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(userResource(user));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ========== Web ==========
app.get('/', (req, res) => res.send('Welcome to the web homepage!'));

// ========== Start Server ==========
app.listen(3000, () => {
  console.log('Node server running on port 3000');
});

/**
 * Summary:
 * - Use Sequelize/TypeORM for migrations/models.
 * - Use crypto for key generation.
 * - Use Redis for cache/queues; Bull for jobs.
 * - Use nodemailer for notifications.
 * - Build controllers, resources, and responses for proper API and web endpoints.
 * - Apply middleware for authentication/validation.
 * - Register routes for APIs (RESTful) and web.
 */
