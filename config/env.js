import { config } from 'dotenv';
config();

export const {
  PORT = 3000,
  NODE_ENV,
  DB_URI= "mongodb+srv://josephhassen41_db_user:Trialuser123@users.726gqih.mongodb.net/",
  ACCESS_TOKEN_EXPIRE_DATE = "15m",
  REFRESH_TOKEN_EXPIRE_DATE = "7d",
  ACCESS_TOKEN_PUBLIC_KEY,
  ACCESS_TOKEN_PRIVATE_KEY,
  REFRESH_TOKEN_PUBLIC_KEY,
  REFRESH_TOKEN_PRIVATE_KEY,
} = {
  ...process.env,
  ACCESS_TOKEN_PUBLIC_KEY: process.env.ACCESS_TOKEN_PUBLIC_KEY?.replace(/\\n/g, '\n'),
  ACCESS_TOKEN_PRIVATE_KEY: process.env.ACCESS_TOKEN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  REFRESH_TOKEN_PUBLIC_KEY: process.env.REFRESH_TOKEN_PUBLIC_KEY?.replace(/\\n/g, '\n'),
  REFRESH_TOKEN_PRIVATE_KEY: process.env.REFRESH_TOKEN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};