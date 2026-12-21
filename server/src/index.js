import 'dotenv/config';

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in server/.env. See .env.example.');
  process.exit(1);
}

// Import after the check, because app.js and the database read the environment
const { default: app } = await import('./app.js');

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`TrueStory API running on http://localhost:${PORT}`);
});
