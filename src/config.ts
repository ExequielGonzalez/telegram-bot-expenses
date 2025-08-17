import dotenv from 'dotenv';

dotenv.config();

interface Config {
  telegram: {
    botToken: string;
    chatIds: number[];
  };
  storage: {
    outputFile: string;
  };
}

const config: Config = {
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    chatIds: process.env.TELEGRAM_CHAT_IDS 
      ? process.env.TELEGRAM_CHAT_IDS.split(',').map(id => parseInt(id.trim()))
      : []
  },
  storage: {
    outputFile: process.env.OUTPUT_FILE || 'messages.txt'
  }
};

if (!config.telegram.botToken) {
  throw new Error('TELEGRAM_BOT_TOKEN is required in environment variables');
}

if (config.telegram.chatIds.length === 0) {
  throw new Error('TELEGRAM_CHAT_IDS is required in environment variables');
}

export default config;