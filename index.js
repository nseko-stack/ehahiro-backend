require('dotenv').config();
const { start, server } = require('./server');
const PORT = process.env.PORT || 5000;

if (typeof start === 'function') {
  start(PORT);
} else if (server && typeof server.listen === 'function') {
  server.listen(PORT, () => {
    console.log(`🚀 Agri-Price Backend running on port ${PORT}`);
  });
}

