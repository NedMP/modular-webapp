import dotenv from 'dotenv';
dotenv.config();
export const config = {
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret',
  baseUrl: process.env.BASE_URL || 'http://localhost:3000'
};