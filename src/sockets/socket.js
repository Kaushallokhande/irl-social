import { io } from "socket.io-client";

const SOCKET_URL = process.env.BACKEND_URL; // Replace with your backend URL

const socket = io(SOCKET_URL, {
  transports: ["websocket"], // Ensure it works on React Native
  forceNew: true,
  reconnectionAttempts: 10,
  timeout: 10000,
});

export default socket;
