// Shared JWT secret for both token creation and verification.
// server.js loads .env before the application routes are imported.
const secret = process.env.JWT_SECRET;
if (!secret) {
  throw new Error('JWT_SECRET is missing. Add JWT_SECRET to server/.env and restart the API.');
}
module.exports = secret;
