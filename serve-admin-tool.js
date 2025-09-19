const express = require('express');
const path = require('path');

const app = express();
const PORT = 3001;

// Serve static files
app.use(express.static('.'));

// Serve the create-admin.html file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'create-admin.html'));
});

app.listen(PORT, () => {
  console.log(`Admin creation tool running at http://localhost:${PORT}`);
  console.log('Open this URL in your browser to create an admin user');
});
