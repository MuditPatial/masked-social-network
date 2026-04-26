#!/bin/bash
set -e
echo "🎭 Setting up MaskedNet..."

# Backend
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  Created backend/.env — please update MONGO_URI and JWT_SECRET"
fi
cd ..

# Frontend
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
if [ ! -f .env ]; then
  cp .env.example .env
fi
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit backend/.env (set MONGO_URI and JWT_SECRET)"
echo "  2. In one terminal: cd backend && npm run dev"
echo "  3. In another terminal: cd frontend && npm run dev"
echo "  4. Open http://localhost:3000"
