const fs = require('fs');
const path = require('path');

const browserDir = path.join(__dirname, '..', '.next', 'browser');
const stylesheetPath = path.join(browserDir, 'default-stylesheet.css');

try {
  fs.mkdirSync(browserDir, { recursive: true });
  if (!fs.existsSync(stylesheetPath)) {
    fs.writeFileSync(stylesheetPath, '/* placeholder default stylesheet for Next.js build */');
  }
} catch (error) {
  console.warn('[build] Unable to prepare default stylesheet placeholder:', error.message);
}
