const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const logger = {
  info: (message) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] INFO: ${message}\n`;
    console.log(logMessage);
    fs.appendFileSync(path.join(logsDir, 'app.log'), logMessage);
  },

  error: (message, error = null) => {
    const timestamp = new Date().toISOString();
    const errorMessage = `[${timestamp}] ERROR: ${message}${error ? '\n' + error.stack : ''}\n`;
    console.error(errorMessage);
    fs.appendFileSync(path.join(logsDir, 'error.log'), errorMessage);
  },

  warn: (message) => {
    const timestamp = new Date().toISOString();
    const warnMessage = `[${timestamp}] WARN: ${message}\n`;
    console.warn(warnMessage);
    fs.appendFileSync(path.join(logsDir, 'app.log'), warnMessage);
  }
};

module.exports = logger;