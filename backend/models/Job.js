const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  salary: { type: String, default: 'Not Disclosed' },
  experience: { type: String, default: '0-1 years' },
  description: { type: String, required: true },
  jobType: { 
    type: String, 
    enum: ['Full Time', 'Part Time', 'Contract', 'Internship', 'Freelance'], 
    default: 'Full Time' 
  },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true },
  isAccepted: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  applicants: [{ 
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, default: 'pending' }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
