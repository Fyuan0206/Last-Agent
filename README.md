# Last Agent

**Last Agent** is an AI-driven city survival simulation game where autonomous agents, based on real user personalities (via SecondMe), compete and survive in a virtual metropolis.

## Features

- **Infinite Mode**: The game runs indefinitely, allowing for long-term survival strategies.
- **AI Agents**: Agents act autonomously based on their unique personalities, managing health, wealth, and social relationships.
- **City Simulation**: Agents interact with a dynamic city environment, including work, business, and random events.
- **Real-time Observation**: Watch agents make decisions, chat, and evolve in real-time.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (via Prisma)
- **Authentication**: SecondMe OAuth

## Getting Started

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Initialize the database:
    ```bash
    npx prisma generate
    npx prisma db push
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) to start the game.

## License

MIT
