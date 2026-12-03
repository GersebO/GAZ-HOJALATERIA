// Procesos PM2 de GAZ. Los lanza deploy/deploy.sh.
const path = require('path')
const root = path.resolve(__dirname, '..')

module.exports = {
  apps: [
    {
      name: 'gaz-api',
      cwd: path.join(root, 'api'), // dotenv lee api/.env desde aquí
      script: 'dist/server.js',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '400M',
      kill_timeout: 30000,
    },
    {
      name: 'gaz-front',
      cwd: path.join(root, 'app'),
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 4021 -H 127.0.0.1',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '600M',
    },
  ],
}
