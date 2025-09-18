import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import User from '../models/User.js'
import { isValidEmail, isStrongPassword } from '../utils/validators.js'

const router = express.Router()

// POST /auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {}

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' })
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' })
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' })
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' })
    }

    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const user = await User.create({ name, email: email.toLowerCase(), passwordHash })

    return res.status(201).json({ userId: user._id.toString(), message: 'Signup successful' })
  } catch (err) {
    next(err)
  }
})

// POST /auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {}

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      return res.status(500).json({ message: 'Server misconfiguration: JWT_SECRET missing' })
    }

    const token = jwt.sign(
      { sub: user._id.toString(), name: user.name, email: user.email },
      jwtSecret,
      { expiresIn: '7d' }
    )

    // Match Android expected response shape
    return res.json({ userId: user._id.toString(), token, name: user.name })
  } catch (err) {
    next(err)
  }
})

export default router
