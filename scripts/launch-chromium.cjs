const fs = require('node:fs');
const { chromium } = require('playwright');

module.exports = function launchChromium() {
  fs.mkdirSync('test-results/screenshots', { recursive: true });
  const systemChromium = '/usr/bin/chromium';
  const executablePath = process.env.CHROMIUM_PATH ||
    (fs.existsSync(systemChromium) ? systemChromium : undefined);
  return chromium.launch({ executablePath });
};
