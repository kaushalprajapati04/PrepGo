import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    college: {
      type: String,
      default: 'Engineering College',
      trim: true,
    },
    branch: {
      type: String,
      default: 'Computer Science & Engineering',
      trim: true,
    },
    year: {
      type: String,
      default: 'Final Year',
      trim: true,
    },
    location: {
      type: String,
      default: 'India',
      trim: true,
    },
    bio: {
      type: String,
      default: 'Aspiring Software Engineer preparing for campus placements and technical interviews.',
      trim: true,
    },
    profile_image: {
      type: String,
      default: '',
    },
    skills: {
      type: [String],
      default: ['Data Structures', 'Algorithms', 'Java', 'Python', 'SQL', 'Web Development'],
    },
    career_interests: {
      type: [String],
      default: ['Software Development Engineer', 'Full Stack Developer', 'Data Engineer'],
    },
    preferred_roles: {
      type: [String],
      default: ['SDE-1', 'Graduate Engineer Trainee', 'Software Developer'],
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
