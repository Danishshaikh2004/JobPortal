const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  type: { type: String, enum: ['user', 'recruiter'], default: 'user' },
  
  // User (Candidate) Profile Fields
  phone: { type: String, default: '' },
  skills: { type: [String], default: [] },
  experience: { type: String, default: '' },
  education: { type: String, default: '' },
  resumeUrl: { type: String, default: '' },
  bio: { type: String, default: '' },
  location: { type: String, default: '' },
  
  // Recruiter Profile Fields
  companyName: { type: String, default: '' },
  companyDescription: { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companyLocation: { type: String, default: '' },
  companyLogo: { type: String, default: '' },
  industry: { type: String, default: '' },
  
  // Profile completion status
  profileCompleted: { type: Boolean, default: false },
  
  // Saved Jobs (for job seekers)
  savedJobs: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }], default: [] }
}, { timestamps: true });

// Compound index to ensure one user per email + type combination
userSchema.index({ email: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);
