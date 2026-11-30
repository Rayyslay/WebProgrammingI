// Refuses to start a production server with settings that would make it unsafe.
// Locally (NODE_ENV=development) nothing is checked.
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// The JWT_SECRET written in .env.example is public on GitHub, so it must never sign real logins
function exampleSecret() {
  try {
    const file = fs.readFileSync(path.join(__dirname, '..', '.env.example'), 'utf8');
    return dotenv.parse(file).JWT_SECRET;
  } catch {
    return undefined;
  }
}

module.exports = function checkConfig() {
  if (process.env.NODE_ENV !== 'production') return;

  const problems = [];
  const secret = process.env.JWT_SECRET || '';
  if (secret.length < 32) problems.push('JWT_SECRET must be set to a random value of at least 32 characters');
  else if (secret === exampleSecret()) problems.push('JWT_SECRET is the public example value from .env.example; generate a new one');
  for (const key of ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'CLIENT_URL']) {
    if (!process.env[key]) problems.push(`${key} is not set`);
  }

  if (problems.length) {
    console.error('Refusing to start in production:\n- ' + problems.join('\n- '));
    process.exit(1);
  }
};
