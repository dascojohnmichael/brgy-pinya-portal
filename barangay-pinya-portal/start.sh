#!/usr/bin/env bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node.js is not installed. Get it from https://nodejs.org"; exit 1; }
[ -d node_modules ] || npm install || exit 1
if [ ! -f data/database.json ] && [ -z "$ADMIN_PASSWORD" ]; then
  read -r -s -p "Choose an admin password for the first run (min 6 chars): " ADMIN_PASSWORD; echo
  export ADMIN_PASSWORD
fi
echo "Starting Barangay Pinya Portal at http://localhost:3000"
exec node server.js
