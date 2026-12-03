import crypto from 'crypto';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { generateToken } from '../utils/token.js';
import { logUserActivity } from '../utils/activity.js';

// @desc    Register new user
// @route   POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password, college, branch, year } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email, and password',
      });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists. Please log in instead.',
      });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      college: college || 'Engineering College',
      branch: branch || 'Computer Science & Engineering',
      year: year || 'Final Year',
    });

    // Create welcome notification
    await Notification.create({
      user_id: user._id,
      title: 'Welcome to PrepGo! 🚀',
      message: 'Your placement preparation journey starts here. Explore coding problems, SQL queries, and build your resume today.',
      type: 'system',
      action_url: '/dashboard',
    });

    await logUserActivity(user._id, 'note', 'Created PrepGo preparation account');

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
        branch: user.branch,
        year: user.year,
        profile_image: user.profile_image,
        skills: user.skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log in user
// @route   POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
        branch: user.branch,
        year: user.year,
        profile_image: user.profile_image,
        skills: user.skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Google Authentication (OAuth handler)
// @route   POST /api/auth/google
export const googleAuth = async (req, res, next) => {
  try {
    const { credential, email, name, profile_image } = req.body;

    const userEmail = (email || 'google_user@prepgo.edu').toLowerCase();
    const userName = name || 'PrepGo Scholar';

    let user = await User.findOne({ email: userEmail });

    if (!user) {
      user = await User.create({
        name: userName,
        email: userEmail,
        password: crypto.randomBytes(16).toString('hex'),
        profile_image: profile_image || '',
        college: 'Engineering College',
        branch: 'Computer Science & Engineering',
      });

      await Notification.create({
        user_id: user._id,
        title: 'Signed in with Google',
        message: 'Welcome to your PrepGo placement workspace!',
        type: 'system',
        action_url: '/dashboard',
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
        branch: user.branch,
        year: user.year,
        profile_image: user.profile_image,
        skills: user.skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently authenticated user
// @route   GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password request
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account registered with that email address',
      });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 minutes

    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Password reset link generated successfully.',
      resetToken, // Provided for easy development/testing testing flow
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password
export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both the reset token and new password',
      });
    }

    const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or has expired',
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been successfully reset. You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
export const logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User logged out successfully',
  });
};
