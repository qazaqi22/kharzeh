# Aryam upgrade
Copy backend/.env and backend/uploads from your previous version. Back up MySQL first. Run npm install --include=optional, npm --prefix backend install, npm run dev. New tables are created automatically. The backend install updates its lockfile for nodemailer.

Email verification and password reset require these additional backend/.env variables:
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
OTP_SECRET=
Use a randomly generated secret of at least 32 characters (node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"). Never commit credentials. Verification is optional for existing and new accounts; it does not block login or orders. SMTP delivery and MySQL integration must be tested locally. Design price is illustrative, not a binding quote. Reports export CSV compatible with Excel, not XLSX. No profit calculation without cost data. Existing AI provider configuration is unchanged.
