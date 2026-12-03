import jwt from 'jsonwebtoken';

export const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'prepgo_super_secret_jwt_key_2026_final_year_project_group_165',
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    }
  );
};
