const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const familyRoutes = require('./routes/family.routes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: "MALAPAKA'S API" }));
app.use('/api/family', familyRoutes);

// Unknown API routes -> JSON 404
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Optional: serve the built React app (run `npm run build` in the project root first).
const dist = path.join(__dirname, '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`MALAPAKA'S API running on http://localhost:${PORT}`));
}

module.exports = app;
