const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Job = require('../models/Job');
const User = require('../models/User');

// Middleware to verify token
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    req.user = user;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    return res.status(401).json({ error: 'Invalid token: ' + err.message });
  }
};

// Get User's Saved Jobs (Protected - Job seekers only)
router.get('/saved', auth, async (req, res) => {
  try {
    console.log('[SAVED] Request received for user:', req.user._id, 'type:', req.user.type);
    
    if (req.user.type !== 'user') {
      return res.status(403).json({ error: 'Only job seekers can view saved jobs' });
    }

    // Get user with savedJobs field
    const user = await User.findById(req.user._id).select('savedJobs');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    console.log('[SAVED] User savedJobs:', user.savedJobs);
    
    // Return empty array if no saved jobs
    if (!user.savedJobs || !Array.isArray(user.savedJobs) || user.savedJobs.length === 0) {
      console.log('[SAVED] No saved jobs, returning empty array');
      return res.json([]);
    }
    
    // Try to fetch saved jobs, but don't fail if some are invalid
    const savedJobsArray = [];
    for (const jobId of user.savedJobs) {
      try {
        // Validate that jobId is a valid ObjectId format
        if (jobId && jobId.toString().match(/^[0-9a-fA-F]{24}$/)) {
          const job = await Job.findById(jobId);
          if (job) {
            savedJobsArray.push(job);
          }
        }
      } catch (err) {
        console.log('[SAVED] Error fetching job:', jobId, err.message);
        // Continue with other jobs
      }
    }
    
    console.log('[SAVED] Returning', savedJobsArray.length, 'saved jobs');
    res.json(savedJobsArray);

  } catch (err) {
    console.error('[SAVED] Error:', err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// Get User's Applications (Protected - Job seekers only)
router.get('/my-applications', auth, async (req, res) => {
  try {
    console.log('[APPS] Request received for user:', req.user._id, 'type:', req.user.type);
    
    if (req.user.type !== 'user') {
      return res.status(403).json({ error: 'Only job seekers can view their applications' });
    }

    // Find all jobs where user has applied
    const jobs = await Job.find({
      'applicants.userId': req.user._id
    });

    console.log('[APPS] Jobs found:', jobs.length);

    // Extract user's applications with job details
    const applications = [];
    jobs.forEach(job => {
      if (!job || !job.applicants) return;
      
      job.applicants.forEach(applicant => {
        if (!applicant || !applicant.userId) return;
        
        try {
          if (applicant.userId.toString() === req.user._id.toString()) {
            applications.push({
              _id: applicant._id,
              jobId: job._id,
              jobTitle: job.title,
              company: job.company,
              location: job.location,
              salary: job.salary,
              jobType: job.jobType,
              appliedAt: applicant.appliedAt,
              status: applicant.status
            });
          }
        } catch (err) {
          console.log('[APPS] Error processing applicant:', err.message);
        }
      });
    });

    console.log('[APPS] Applications found:', applications.length);

    // Sort by application date (newest first)
    applications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

    res.json(applications);

  } catch (err) {
    console.error('[APPS] Error:', err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// Get All Jobs (Public)
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Jobs by Recruiter (Protected)
router.get('/my-jobs', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can view their posted jobs' });
    }

    const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get All Applicants for Recruiter's Jobs (Protected)
router.get('/applicants', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can view applicants' });
    }

    const jobs = await Job.find({ postedBy: req.user._id })
      .populate('applicants.userId', 'name email phone skills experience education bio location');

    const allApplicants = [];
    jobs.forEach(job => {
      if (job.applicants) {
        job.applicants.forEach(applicant => {
          allApplicants.push({
            _id: applicant._id,
            userId: applicant.userId,
            jobId: job._id,
            jobTitle: job.title,
            company: job.company,
            appliedAt: applicant.appliedAt,
            status: applicant.status
          });
        });
      }
    });

    allApplicants.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    res.json(allApplicants);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Accept Applicant (Protected)
router.put('/accept-applicant/:applicantId', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can accept applicants' });
    }

    const { jobId } = req.body;
    const job = await Job.findOne({ _id: jobId, postedBy: req.user._id });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found or you are not authorized' });
    }

    const applicant = job.applicants.id(req.params.applicantId);
    
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }

    applicant.status = 'accepted';
    await job.save();

    const acceptedCount = job.applicants.filter(a => a.status === 'accepted').length;
    res.json({ message: 'Applicant accepted successfully', acceptedCount });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Reject Applicant (Protected)
router.put('/reject-applicant/:applicantId', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can reject applicants' });
    }

    const { jobId } = req.body;
    const job = await Job.findOne({ _id: jobId, postedBy: req.user._id });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found or you are not authorized' });
    }

    const applicant = job.applicants.id(req.params.applicantId);
    
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }

    applicant.status = 'rejected';
    await job.save();

    res.json({ message: 'Applicant rejected successfully' });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Remove Applicant (Protected)
router.delete('/remove-applicant/:applicantId', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can remove applicants' });
    }

    const { jobId } = req.body;
    const job = await Job.findOne({ _id: jobId, postedBy: req.user._id });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found or you are not authorized' });
    }

    job.applicants.pull({ _id: req.params.applicantId });
    await job.save();

    res.json({ message: 'Applicant removed successfully' });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get Single Job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    job.views += 1;
    await job.save();
    
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Increment job view count
router.put('/:id/view', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    job.views += 1;
    await job.save();
    
    res.json({ message: 'View count updated', views: job.views });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Job (Protected)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can update jobs' });
    }

    const job = await Job.findOne({ _id: req.params.id, postedBy: req.user._id });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found or you are not authorized to update it' });
    }

    const { title, location, salary, experience, description, jobType, isActive } = req.body;

    job.title = title || job.title;
    job.location = location || job.location;
    job.salary = salary || job.salary;
    job.experience = experience || job.experience;
    job.description = description || job.description;
    job.jobType = jobType || job.jobType;
    if (isActive !== undefined) job.isActive = isActive;

    await job.save();
    res.json(job);

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete Job (Protected)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can delete jobs' });
    }

    const job = await Job.findOneAndDelete({ _id: req.params.id, postedBy: req.user._id });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found or you are not authorized to delete it' });
    }

    res.json({ message: 'Job deleted successfully' });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Accept Job (Protected)
router.put('/accept/:id', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can accept jobs' });
    }

    const job = await Job.findOne({ _id: req.params.id, postedBy: req.user._id });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found or you are not authorized to accept it' });
    }

    job.isAccepted = true;
    await job.save();

    res.json({ message: 'Job accepted successfully', job });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Apply for a Job (Protected)
router.post('/apply/:id', auth, async (req, res) => {
  try {
    if (req.user.type !== 'user') {
      return res.status(403).json({ error: 'Only job seekers can apply for jobs' });
    }

    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const alreadyApplied = job.applicants.some(
      applicant => applicant.userId && applicant.userId.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    job.applicants.push({
      userId: req.user._id,
      appliedAt: new Date(),
      status: 'pending'
    });

    job.views += 1;
    await job.save();

    res.json({ message: 'Application submitted successfully', job });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Save a Job (Protected)
router.post('/save/:id', auth, async (req, res) => {
  try {
    if (req.user.type !== 'user') {
      return res.status(403).json({ error: 'Only job seekers can save jobs' });
    }

    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const user = await User.findById(req.user._id);
    
    if (user.savedJobs.includes(job._id)) {
      return res.status(400).json({ error: 'Job already saved' });
    }

    user.savedJobs.push(job._id);
    await user.save();

    res.json({ message: 'Job saved successfully', savedJobs: user.savedJobs });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Remove Saved Job (Protected)
router.delete('/save/:id', auth, async (req, res) => {
  try {
    if (req.user.type !== 'user') {
      return res.status(403).json({ error: 'Only job seekers can remove saved jobs' });
    }

    const user = await User.findById(req.user._id);
    
    if (!user.savedJobs.includes(req.params.id)) {
      return res.status(400).json({ error: 'Job not in saved list' });
    }

    user.savedJobs.pull(req.params.id);
    await user.save();

    res.json({ message: 'Job removed from saved list', savedJobs: user.savedJobs });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Create Job (Protected - Recruiters only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.type !== 'recruiter') {
      return res.status(403).json({ error: 'Only recruiters can post jobs' });
    }

    const { title, company, location, salary, experience, description, jobType } = req.body;

    const job = new Job({
      title,
      company: req.user.companyName || company,
      location,
      salary,
      experience,
      description,
      jobType,
      postedBy: req.user._id
    });

    await job.save();
    res.status(201).json(job);

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
