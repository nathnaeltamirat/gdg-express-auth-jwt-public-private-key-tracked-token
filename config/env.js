import { config } from 'dotenv';
config({ path: `.env.${process.env.NODE_ENV || 'development'}.local` });


import fs from 'fs';
import path from 'path';

export const {
  PORT,
  NODE_ENV,
  DB_URI,
  ACCESS_TOKEN_EXPIRE_DATE,
  REFRESH_TOKEN_EXPIRE_DATE,
  ACCESS_TOKEN_PUBLIC_KEY,
  ACCESS_TOKEN_PRIVATE_KEY,
  REFRESH_TOKEN_PUBLIC_KEY,
  REFRESH_TOKEN_PRIVATE_KEY,
} = {
  ...process.env,
  ACCESS_TOKEN_PUBLIC_KEY: fs.readFileSync(path.resolve('access_public.key'), 'utf8'),
  ACCESS_TOKEN_PRIVATE_KEY: fs.readFileSync(path.resolve('access_private.key'), 'utf8'),
  REFRESH_TOKEN_PUBLIC_KEY: fs.readFileSync(path.resolve('refresh_public.key'), 'utf8'),
  REFRESH_TOKEN_PRIVATE_KEY: fs.readFileSync(path.resolve('refresh_private.key'), 'utf8'),
};