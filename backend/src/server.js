import app from './app.js';
import { connectDB, disconnectDB } from './config/database.js';
import User from './models/User.js';
import { seedDatabase } from '../scripts/seed.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Ensure database contains the demo user and seed banks
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Database is empty. Automatically seeding demo data...');
      await seedDatabase();
    }

    const server = app.listen(PORT, () => {
      console.log(`=========================================`);
      console.log(`PrepGo API Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Ready to serve placement prep requests! 🚀`);
      console.log(`=========================================`);
    });

    // Graceful Shutdown
    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Shutting down server gracefully...`);
      server.close(async () => {
        await disconnectDB();
        console.log('PrepGo Server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
