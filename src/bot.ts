import { Telegraf, Context } from 'telegraf';
import { Message } from 'telegraf/typings/core/types/typegram';
import config from './config';
import { parseMessage, formatMessageForStorage } from './messageParser';
import { FileStorage } from './fileStorage';
import { CSVStorage } from './csvStorage';
import { parseExpenseMessage, isExpenseMessage } from './expenseParser';
import ErrorHandler from './errorHandler';

class TelegramBot {
  private bot: Telegraf<Context>;
  private fileStorage: FileStorage;
  private csvStorage: CSVStorage;
  private monitoredChatIds: Set<number>;

  constructor() {
    this.bot = new Telegraf(config.telegram.botToken);
    this.fileStorage = new FileStorage();
    this.csvStorage = new CSVStorage();
    this.monitoredChatIds = new Set(config.telegram.chatIds);
    
    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.bot.on('text', this.handleTextMessage.bind(this));
    this.bot.on('photo', this.handlePhotoMessage.bind(this));
    this.bot.on('video', this.handleVideoMessage.bind(this));
    this.bot.on('document', this.handleDocumentMessage.bind(this));
    this.bot.on('audio', this.handleAudioMessage.bind(this));
    this.bot.on('voice', this.handleVoiceMessage.bind(this));
    this.bot.on('animation', this.handleAnimationMessage.bind(this));
    this.bot.on('sticker', this.handleStickerMessage.bind(this));
    this.bot.on('location', this.handleLocationMessage.bind(this));
    this.bot.on('venue', this.handleVenueMessage.bind(this));
    this.bot.on('contact', this.handleContactMessage.bind(this));
    this.bot.on('dice', this.handleDiceMessage.bind(this));
    this.bot.on('poll', this.handlePollMessage.bind(this));
    this.bot.on('game', this.handleGameMessage.bind(this));

    this.bot.on('message', this.handleUnknownMessage.bind(this));

    this.bot.catch((err, ctx) => {
      ErrorHandler.logError(err as Error, 'Bot catch handler');
      ctx.reply('Sorry, something went wrong. Please try again later.').catch(() => {});
    });

    process.on('unhandledRejection', (reason, promise) => {
      ErrorHandler.logError(reason as Error, 'Unhandled Rejection');
    });

    process.on('uncaughtException', (error) => {
      ErrorHandler.logError(error, 'Uncaught Exception');
      process.exit(1);
    });
  }

  private async handleTextMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'text');
  }

  private async handlePhotoMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'photo');
  }

  private async handleVideoMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'video');
  }

  private async handleDocumentMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'document');
  }

  private async handleAudioMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'audio');
  }

  private async handleVoiceMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'voice');
  }

  private async handleAnimationMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'animation');
  }

  private async handleStickerMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'sticker');
  }

  private async handleLocationMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'location');
  }

  private async handleVenueMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'venue');
  }

  private async handleContactMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'contact');
  }

  private async handleDiceMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'dice');
  }

  private async handlePollMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'poll');
  }

  private async handleGameMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'game');
  }

  private async handleUnknownMessage(ctx: Context): Promise<void> {
    await this.handleMessage(ctx, 'unknown');
  }

  private async handleMessage(ctx: Context, messageType: string): Promise<void> {
    try {
      const chatId = ctx.chat?.id;
      if (!chatId) {
        ErrorHandler.logWarning('No chat ID found in message context', 'handleMessage');
        return;
      }

      if (!this.monitoredChatIds.has(chatId)) {
        return;
      }

      const message = ctx.message;
      if (!message) {
        ErrorHandler.logWarning('No message found in context', 'handleMessage');
        return;
      }

      // Check if this is an expense message
      if ('text' in message && message.text && isExpenseMessage(message.text)) {
        await this.handleExpenseMessage(ctx, message);
      } else {
        await this.handleRegularMessage(ctx, message);
      }

    } catch (error) {
      ErrorHandler.logError(error as Error, `handleMessage (${messageType})`);
    }
  }

  private async handleExpenseMessage(ctx: Context, message: Message): Promise<void> {
    try {
      const chatId = ctx.chat?.id!;
      const parsedExpense = parseExpenseMessage(message, chatId);

      if (parsedExpense.isValid && parsedExpense.expense) {
        await this.csvStorage.storeExpense(parsedExpense.expense);
        ErrorHandler.logInfo(
          `Expense recorded: €${parsedExpense.expense.amount} - ${parsedExpense.expense.description} by ${parsedExpense.expense.payer}`,
          'handleExpenseMessage'
        );
      } else {
        ErrorHandler.logWarning(
          `Invalid expense message: ${parsedExpense.error}`,
          'handleExpenseMessage'
        );
      }

      // Also store in txt file for completeness
      const parsedMessage = parseMessage(message);
      await this.fileStorage.storeMessage(parsedMessage);

    } catch (error) {
      ErrorHandler.logError(error as Error, 'handleExpenseMessage');
    }
  }

  private async handleRegularMessage(ctx: Context, message: Message): Promise<void> {
    try {
      const parsedMessage = parseMessage(message);
      await this.fileStorage.storeMessage(parsedMessage);

      ErrorHandler.logInfo(
        `Message stored from ${parsedMessage.username} (${parsedMessage.firstName}) in chat ${parsedMessage.chatId}`,
        'handleRegularMessage'
      );

    } catch (error) {
      ErrorHandler.logError(error as Error, 'handleRegularMessage');
    }
  }

  async start(): Promise<void> {
    try {
      await this.bot.launch();
      ErrorHandler.logInfo('Telegram bot started successfully', 'Bot.start');
      ErrorHandler.logInfo(`Monitoring chat IDs: ${Array.from(this.monitoredChatIds).join(', ')}`, 'Bot.start');
    } catch (error) {
      ErrorHandler.logError(error as Error, 'Bot.start');
      throw error;
    }
  }

  async stop(): Promise<void> {
    try {
      await this.bot.stop();
      ErrorHandler.logInfo('Telegram bot stopped', 'Bot.stop');
    } catch (error) {
      ErrorHandler.logError(error as Error, 'Bot.stop');
      throw error;
    }
  }

  getBot(): Telegraf<Context> {
    return this.bot;
  }
}

export default TelegramBot;