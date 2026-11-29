// Loads settings from backend/.env, or from the repo root .env if that is where it lives.
// Values already set in the environment win; backend/.env wins over the root file.
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env'), quiet: true });
dotenv.config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });
