#!/usr/bin/env bash
# Project Bridge local setup script
set -e

echo "Installing backend dependencies..."
cd backend
npm install

if [ ! -f .env ]; then
  echo "Creating backend/.env from .env.example..."
  cp ../.env.example .env
  echo "Fill in backend/.env with your own credentials before starting the server."
fi

cd ..

echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo "Setup complete."
echo "Next steps:"
echo "  1. Create the database: createdb project_bridge"
echo "  2. Load the schema: psql project_bridge < database/schema.sql"
echo "  3. Fill in backend/.env"
echo "  4. Run 'npm run dev' in backend/ and frontend/ in separate terminals"
