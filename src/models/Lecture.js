import mongoose from 'mongoose'

const lectureSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    lectureName: { type: String, required: true, trim: true },
    day: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      index: true,
    },
    fromTime: { type: String, required: true }, // HH:mm 24-hour format
    toTime: { type: String, required: true },   // HH:mm 24-hour format
    lecturerName: { type: String, default: null },
    roomNumber: { type: String, default: null },
  },
  { timestamps: true }
)

// Optional: avoid overlapping unique constraints here; allow duplicates across users
lectureSchema.index({ userId: 1, day: 1, fromTime: 1 })

const Lecture = mongoose.model('Lecture', lectureSchema)
export default Lecture
