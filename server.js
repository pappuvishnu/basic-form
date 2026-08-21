const path = require('node:path');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const scrypt = promisify(crypto.scrypt);

app.use(express.json());
app.use(express.static(path.join(__dirname)));

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

app.post('/api/register', async (request, response) => {
  const { name, email, password } = request.body;
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedName || normalizedName.length < 2) {
    return response.status(400).json({ message: 'Please enter a valid name.' });
  }

  if (!isValidEmail(normalizedEmail)) {
    return response.status(400).json({ message: 'Please enter a valid email address.' });
  }

  if (typeof password !== 'string' || password.length < 8) {
    return response.status(400).json({ message: 'Password must be at least 8 characters.' });
  }

  try {
    const passwordHash = await hashPassword(password);
    await User.create({ name: normalizedName, email: normalizedEmail, passwordHash });
    return response.status(201).json({ message: 'Account created successfully.' });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'An account with this email already exists.' });
    }

    console.error('Registration error:', error.message);
    return response.status(500).json({ message: 'Unable to create account right now.' });
  }
});

app.get('*splat', (request, response) => {
  response.sendFile(path.join(__dirname, 'index.html'));
});

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing from the .env file.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB Atlas');
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
