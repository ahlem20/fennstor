const crypto = require("crypto");

let cachedSecret = null;

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
    return process.env.JWT_SECRET.trim();
  }
  if (!cachedSecret) {
    cachedSecret = crypto.randomBytes(48).toString("hex");
  }
  return cachedSecret;
}

module.exports = { getJwtSecret };
