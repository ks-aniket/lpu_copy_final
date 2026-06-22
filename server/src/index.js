const app = require('./app');
const config = require('./config');

app.listen(config.port, () => {
  console.log(`HR Analytics Dashboard API running on http://localhost:${config.port}`);
});