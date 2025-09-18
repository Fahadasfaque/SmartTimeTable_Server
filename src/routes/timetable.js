import express from 'express'
import Lecture from '../models/Lecture.js'
import auth from '../middleware/auth.js'
import { isValidDay, isValidTime } from '../utils/validators.js'

const router = express.Router()

// Apply JWT auth to all timetable routes
router.use(auth)

// GET /timetable?day=Monday
// Returns current user's lectures, optionally filtered by day, sorted by day then fromTime
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.sub
    const { day } = req.query

    const query = { userId }
    if (day) {
      if (!isValidDay(day)) return res.status(400).json({ message: 'Invalid day' })
      query.day = day
    }

    const items = await Lecture.find(query).sort({ day: 1, fromTime: 1 })
    res.json(items)
  } catch (err) {
    next(err)
  }
})

// POST /timetable
// Body: { lectureName, day, fromTime, toTime, lecturerName?, roomNumber? }
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user.sub
    const { lectureName, day, fromTime, toTime, lecturerName, roomNumber } = req.body || {}

    if (!lectureName || !day || !fromTime || !toTime) {
      return res.status(400).json({ message: 'lectureName, day, fromTime, toTime are required' })
    }
    if (!isValidDay(day)) return res.status(400).json({ message: 'Invalid day' })
    if (!isValidTime(fromTime) || !isValidTime(toTime)) {
      return res.status(400).json({ message: 'Time must be in HH:mm 24-hour format' })
    }
    if (fromTime >= toTime) return res.status(400).json({ message: 'fromTime must be earlier than toTime' })

    const created = await Lecture.create({
      userId,
      lectureName,
      day,
      fromTime,
      toTime,
      lecturerName: lecturerName || null,
      roomNumber: roomNumber || null,
    })

    res.status(201).json(created)
  } catch (err) {
    next(err)
  }
})

// PUT /timetable/:id
router.put('/:id', async (req, res, next) => {
  try {
    const userId = req.user.sub
    const { id } = req.params
    const { lectureName, day, fromTime, toTime, lecturerName, roomNumber } = req.body || {}

    const update = {}
    if (lectureName !== undefined) update.lectureName = lectureName
    if (day !== undefined) {
      if (!isValidDay(day)) return res.status(400).json({ message: 'Invalid day' })
      update.day = day
    }
    if (fromTime !== undefined) {
      if (!isValidTime(fromTime)) return res.status(400).json({ message: 'Invalid fromTime' })
      update.fromTime = fromTime
    }
    if (toTime !== undefined) {
      if (!isValidTime(toTime)) return res.status(400).json({ message: 'Invalid toTime' })
      update.toTime = toTime
    }
    if (lecturerName !== undefined) update.lecturerName = lecturerName || null
    if (roomNumber !== undefined) update.roomNumber = roomNumber || null

    // If both provided, check ordering
    const fTime = update.fromTime ?? fromTime
    const tTime = update.toTime ?? toTime
    if (fTime && tTime && fTime >= tTime) {
      return res.status(400).json({ message: 'fromTime must be earlier than toTime' })
    }

    const updated = await Lecture.findOneAndUpdate({ _id: id, userId }, { $set: update }, { new: true })
    if (!updated) return res.status(404).json({ message: 'Lecture not found' })
    res.json(updated)
  } catch (err) {
    next(err)
  }
})

// DELETE /timetable/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const userId = req.user.sub
    const { id } = req.params

    const deleted = await Lecture.findOneAndDelete({ _id: id, userId })
    if (!deleted) return res.status(404).json({ message: 'Lecture not found' })
    res.json({ message: 'Deleted', id })
  } catch (err) {
    next(err)
  }
})

export default router
