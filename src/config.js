export const APP_NAME = "Socialgram";

export const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

/** Full address of a path that the server gave us. */
export const serverUrl = (path) => `${API_URL}${path}`;

/** Full address of a picture stored on the server, or undefined if none. */
export const assetUrl = (path) =>
  path
    ? `${API_URL}/assets/${path.split("/").map(encodeURIComponent).join("/")}`
    : undefined;
