import TelegramBot from './bot';
import ErrorHandler from './errorHandler';

async function main(): Promise<void> {
  try {
    ErrorHandler.logInfo('Starting Telegram Message Bot...', 'main');
    
    const bot = new TelegramBot();
    
    process.on('SIGINT', async () => {
      ErrorHandler.logInfo('Received SIGINT, shutting down gracefully...', 'main');
      await bot.stop();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      ErrorHandler.logInfo('Received SIGTERM, shutting down gracefully...', 'main');
      await bot.stop();
      process.exit(0);
    });

    await bot.start();
    
    ErrorHandler.logInfo('Bot is running. Press Ctrl+C to stop.', 'main');
    
  } catch (error) {
    ErrorHandler.logError(error as Error, 'main');
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((error) => {
    ErrorHandler.logError(error as Error, 'main');
    process.exit(1);
  });
}

export default TelegramBot;