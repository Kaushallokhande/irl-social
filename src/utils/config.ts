// src/config.ts
import { BACKEND_URL as ENV_BACKEND_URL } from '@env';

export const BACKEND_URL = ENV_BACKEND_URL || "http://192.168.209.48:8005";

console.log("BACKEND_URL", BACKEND_URL);
