# RuVango Wine Cost Calculator

A professional wine cost calculation tool built with React, TypeScript, and Supabase.

## Features

- Wine cost calculation and analysis
- User authentication and role management
- Admin dashboard for user management
- Modern, responsive UI with shadcn/ui components
- Real-time data synchronization with Supabase

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui
- **Backend**: Supabase (Authentication & Database)
- **State Management**: React Query
- **Routing**: React Router v6

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/ruvango-wine-cost-calculator.git
cd ruvango-wine-cost-calculator
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with your Supabase credentials:
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:8080`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/     # React components
├── contexts/       # React contexts
├── hooks/          # Custom React hooks
├── lib/           # Utility libraries and Supabase client
├── pages/         # Page components
└── App.tsx        # Main application component
```

## License

© 2025 RuVango. All rights reserved.
