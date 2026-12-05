module.exports = {
  apps: [
    {
      name: "suamaytinhfixed",
      cwd: "/var/www/suamaytinhfixed",
      script: ".next/standalone/server.js",
      node_args: "--env-file=.env --max-old-space-size=384",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "450M",
      env: {
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: "3000",
      },
    },
  ],
};
