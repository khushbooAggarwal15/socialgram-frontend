import { io } from "socket.io-client";
import { API_URL } from "config";

let socket = null;
const listeners = new Set(); // [event, handler] pairs

/** Opens the live connection. Returns a function that closes it. */
export const connectRealtime = (token) => {
  const current = io(API_URL, { auth: { token } });
  socket = current;
  listeners.forEach(([event, handler]) => current.on(event, handler));
  return () => {
    current.disconnect();
    if (socket === current) socket = null;
  };
};

/** Listens to "message", "read", "typing" or "connect". Returns the undo. */
export const listen = (event, handler) => {
  const listener = [event, handler];
  listeners.add(listener);
  socket?.on(event, handler);
  return () => {
    listeners.delete(listener);
    socket?.off(event, handler);
  };
};

export const sendTyping = (userId) => {
  if (socket?.connected) socket.emit("typing", userId);
};
