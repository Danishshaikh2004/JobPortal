const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, type } = req.body;

    // Check if user already exists with same email AND type
    const existingUser = await User.findOne({ email, type });
    if (existingUser) {
      return res.status(400).json({ error: `User with this email already exists as ${type}` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      type
    });

    await user.save();

    res.status(201).json({ message: 'User registered successfully' });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, type } = req.body;

    // Check if JWT_SECRET is defined
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not defined in environment variables');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user type matches the selected type
    if (type && user.type !== type) {
      return res.status(401).json({ error: 'Invalid credentials for this user type' });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('Login successful for user:', user.email, 'Type:', user.type);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        type: user.type,
        profileCompleted: user.profileCompleted
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get User Profile
router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);

  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// Update User Profile
router.put('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const {
      name,
      phone,
      skills,
      experience,
      education,
      resumeUrl,
      bio,
      location,
      companyName,
      companyDescription,
      companyWebsite,
      companyLocation,
      companyLogo,
      industry
    } = req.body;

    const updateData = {
      profileCompleted: true
    };

    // Add name field (common for both user types)
    if (name) updateData.name = name;

    // Common fields (available for both user types)
    if (phone) updateData.phone = phone;
    if (bio) updateData.bio = bio;
    if (location) updateData.location = location;

    // User specific fields
    if (skills) updateData.skills = skills;
    if (experience) updateData.experience = experience;
    if (education) updateData.education = education;
    if (resumeUrl) updateData.resumeUrl = resumeUrl;

    // Recruiter specific fields
    if (companyName) updateData.companyName = companyName;
    if (companyDescription) updateData.companyDescription = companyDescription;
    if (companyWebsite) updateData.companyWebsite = companyWebsite;
    if (companyLocation) updateData.companyLocation = companyLocation;
    if (companyLogo) updateData.companyLogo = companyLogo;
    if (industry) updateData.industry = industry;

    const user = await User.findByIdAndUpdate(
      decoded.id,
      updateData,
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);

  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
