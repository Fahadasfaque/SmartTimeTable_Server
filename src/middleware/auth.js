import jwt from 'jsonwebtoken'

export default function auth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Missing token' })

  const secret = process.env.JWT_SECRET
  if (!secret) return res.status(500).json({ message: 'Server misconfiguration: JWT_SECRET missing' })

  try {
    const payload = jwt.verify(token, secret)
    req.user = payload
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}
