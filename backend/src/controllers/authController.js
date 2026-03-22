const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');

// Auth Controller
exports.register = async (req, res) => {
  try {
    const {name, email, password, phone} = req.body;

    let user = await User.findOne({email});
    if (user) {
      return res.status(400).json({message: 'Email already exists'});
    }

    user = new User({name, email, password, phone, role: 'client'});
    await user.save();

    const token = jwt.sign({id: user._id, role: user.role}, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRE,
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.login = async (req, res) => {
  try {
    const {email, password} = req.body;

    const user = await User.findOne({email}).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({message: 'Invalid credentials'});
    }

    const token = jwt.sign({id: user._id, role: user.role}, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRE,
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.logout = (req, res) => {
  res.json({message: 'Logged out successfully'});
};
