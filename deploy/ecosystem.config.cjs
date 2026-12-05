const fs = require("fs");
const path = require("path");

function loadDotEnv(filePath) {
  const env = {};
  if (!fs.existsSync(filePath)) return env;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    // Never overwrite a non-empty value with an empty duplicate template line
    if (val === "" && env[key]) continue;
    env[key] = val;
  }
  return env;
}

const appDir = "/var/www/suamaytinhfixed";
const fileEnv = loadDotEnv(path.join(appDir, ".env"));

module.exports = {
  apps: [
    {
      name: "suamaytinhfixed",
      cwd: appDir,
      script: ".next/standalone/server.js",
      node_args: "--max-old-space-size=384",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "450M",
      env: {
        ...fileEnv,
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: "3000",
      },
    },
  ],
};
