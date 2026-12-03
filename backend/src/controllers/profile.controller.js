import User from '../models/User.js';

// @desc    Get user profile
// @route   GET /api/profile
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
export const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      college,
      branch,
      year,
      location,
      bio,
      skills,
      career_interests,
      preferred_roles,
      profile_image,
    } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (college) user.college = college;
    if (branch) user.branch = branch;
    if (year) user.year = year;
    if (location) user.location = location;
    if (bio) user.bio = bio;
    if (skills) user.skills = skills;
    if (career_interests) user.career_interests = career_interests;
    if (preferred_roles) user.preferred_roles = preferred_roles;
    if (profile_image !== undefined) user.profile_image = profile_image;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      profile: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/profile/password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password does not match our records',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};
