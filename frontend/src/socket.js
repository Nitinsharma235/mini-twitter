import { io } from "socket.io-client";

const token = localStorage.getItem("token");

export const socket = io("http://localhost", {
  auth: { token },
  transports: ["websocket"],
  path: "/socket.io", 
});
