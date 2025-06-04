// src/config.ts
import { BACKEND_URL as ENV_BACKEND_URL } from '@env';

export const BACKEND_URL ="http://192.168.174.48:8005"|| ENV_BACKEND_URL || "https://backend.irlsocial.in"; 

console.log("BACKEND_URL", BACKEND_URL);