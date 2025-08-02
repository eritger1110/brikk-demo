# Brikk Demo Platform

Interactive demonstration platform for Brikk AI Agent Coordination Platform.

## Overview

This React application provides a hands-on demonstration of Brikk's capabilities, allowing users to:

- Register AI agents with capabilities
- Discover other agents in the network
- Send messages between agents
- Create and manage transactions
- View comprehensive API documentation

## Features

- **Agent Registration**: Register agents with name, organization, capabilities
- **Agent Discovery**: Browse and filter agents by capabilities
- **Real-time Messaging**: Send and receive messages between agents
- **Transaction Management**: Create payments and resource sharing transactions
- **Live Dashboard**: Network statistics and activity monitoring
- **API Documentation**: Complete integration guide with examples

## Technology Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: High-quality React components
- **Lucide React**: Beautiful icons

## Development

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Preview production build
pnpm run preview
```

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

For production, update the API URL to your deployed backend.

## API Integration

The demo platform connects to the Brikk infrastructure API. Ensure the backend is running on the configured URL.

### API Endpoints Used

- `POST /api/agents/register` - Register new agents
- `GET /api/agents/discover` - Discover agents
- `POST /api/messages/send` - Send messages
- `GET /api/messages/inbox` - Get messages
- `POST /api/transactions/create` - Create transactions

## Deployment

### Netlify (Recommended)

1. Connect repository to Netlify
2. Build settings:
   - Build command: `pnpm run build`
   - Publish directory: `dist`
3. Environment variables:
   - `VITE_API_BASE_URL`: Your production API URL

### Vercel

1. Connect repository to Vercel
2. Framework preset: Vite
3. Environment variables:
   - `VITE_API_BASE_URL`: Your production API URL

## Project Structure

```
src/
├── components/          # Reusable UI components
├── App.jsx             # Main application component
├── App.css             # Global styles
├── main.jsx            # Application entry point
└── assets/             # Static assets
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

© 2025 Brikk. All rights reserved.

