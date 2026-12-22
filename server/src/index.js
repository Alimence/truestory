import 'dotenv/config';

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET. Set it in server/.env (see .env.example) or in your hosting settings.');
  process.exit(1);
}

// Import after the check, because app.js and the database read the environment
const { default: app } = await import('./app.js');
const { default: db } = await import('./db/database.js');
const { bootstrapModerator } = await import('./db/bootstrap.js');

// Optional: make sure a moderator account exists (useful on hosting without a shell)
if (process.env.ADMIN_EMAIL) {
  try {
    bootstrapModerator(db, {
      username: process.env.ADMIN_USERNAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    console.log(`Moderator account ready: ${process.env.ADMIN_USERNAME}`);
  } catch (err) {
    console.error(`Could not set up the moderator account: ${err.message}`);
  }
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`TrueStory API running on http://localhost:${PORT}`);
});
