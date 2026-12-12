import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Always load server/.env regardless of the caller's working directory
dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url)),
});
