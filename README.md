# Telegram Family Expense Bot

A Node.js + TypeScript Telegram bot that monitors family chats for expense messages and stores them in both TXT and CSV formats. Perfect for tracking family expenses with easy Google Sheets integration!

## Features

### 📊 Expense Tracking
- **Automatic Expense Detection**: Parses messages in format "22.23 - super dia - exe"
- **CSV Storage**: Creates monthly CSV files (expenses_YYYY-MM.csv) for easy import
- **Google Sheets Integration**: Optional automatic sync to Google Sheets
- **Dual Storage**: All messages stored in TXT, expenses stored separately in CSV

### 📱 Message Monitoring
- Monitors multiple Telegram chats for incoming messages
- Parses messages to extract structured data:
  - Timestamp (ISO format)
  - Username, first name, and user ID
  - Chat ID
  - Message type (text, photo, video, etc.)
  - Message content
- Supports all message types (text, photos, videos, documents, audio, etc.)
- Basic error handling and console logging
- Graceful shutdown handling
- Environment-based configuration

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Telegram bot token (@BotFather)
- Chat IDs to monitor
- Google Sheets account (optional, for Google Sheets integration)

## Expense Tracking

### How It Works

1. **Send Expense Messages**: Use the format `AMOUNT - DESCRIPTION - PAYER` in your Telegram chat
   - Example: `22.23 - super dia - exe`
   - Example: `45.50 - groceries - mom`
   - Example: `15.00 - taxi - dad`

2. **Automatic Processing**: The bot will:
   - Detect expense messages
   - Parse amount, description, and payer
   - Store in monthly CSV files
   - Optionally sync to Google Sheets
   - Keep all messages in TXT files for reference

### Supported Message Format

**Exact Format Required**: `AMOUNT - DESCRIPTION - PAYER`

- **AMOUNT**: Number with decimal (e.g., `22.23`, `45`, `150.75`)
- **DESCRIPTION**: Any text describing the expense
- **PAYER**: Name or username of who paid

**Examples**:
```
22.23 - super dia - exe
45.50 - groceries - mom
15.00 - taxi - dad
120.00 - electricity bill - household
```

### File Organization

```
telegram-bot/
├── txt/
│   └── messages.txt          # All messages (expenses and non-expenses)
├── csv/
│   ├── expenses_2025-07.csv  # July expenses
│   ├── expenses_2025-08.csv  # August expenses
│   └── expenses_2025-09.csv  # September expenses
└── src/
```

### CSV Format

Expenses are stored in Google Sheets-ready CSV format:

```csv
Date,Amount,Description,Payer,Chat ID
2025-08-07,22.23,super dia,exe,-123456789
2025-08-07,45.50,groceries,mom,-123456789
2025-08-07,15.00,taxi,dad,-123456789
```

### Google Sheets Integration

**Optional**: Enable automatic sync to Google Sheets

1. **Create a Google Sheet**:
   - Go to [Google Sheets](https://sheets.google.com)
   - Create a new spreadsheet
   - Note the Spreadsheet ID from the URL

2. **Create Service Account**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable Google Sheets API
   - Create a service account
   - Download the JSON key file

3. **Share the Spreadsheet**:
   - Share your Google Sheet with the service account email

4. **Configure Environment**:
   ```env
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your_service_account_email@your-project.iam.gserviceaccount.com
   GOOGLE_SERVICE_ACCOUNT_KEY=your_google_service_account_key
   GOOGLE_SPREADSHEET_ID=your_spreadsheet_id
   GOOGLE_SHEET_NAME=Expenses
   ```

## Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Edit the `.env` file with your configuration:
   ```env
   # Telegram Bot Configuration
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
   TELEGRAM_CHAT_IDS=-123456789,-987654321  # Comma-separated list of chat IDs to monitor

   # File Storage Configuration
   OUTPUT_FILE=messages.txt

   # Google Sheets Integration (Optional)
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your_service_account_email@your-project.iam.gserviceaccount.com
   GOOGLE_SERVICE_ACCOUNT_KEY=your_google_service_account_key
   GOOGLE_SPREADSHEET_ID=your_spreadsheet_id
   GOOGLE_SHEET_NAME=Expenses
   ```

### Getting Your Telegram Bot Token

1. Contact [@BotFather](https://t.me/BotFather) on Telegram
2. Use the `/newbot` command to create a new bot
3. Follow the prompts to get your bot token

### Getting Chat IDs

To get the chat ID you want to monitor:
1. Add your bot to the chat/group
2. Send a message to the bot in that chat
3. Check the console output for the chat ID, or use a tool like [@userinfobot](https://t.me/userinfobot)

### Setting Up Google Sheets Integration

1. **Create a Google Sheet**:
   - Go to [Google Sheets](https://sheets.google.com)
   - Create a new spreadsheet
   - Note the Spreadsheet ID from the URL

2. **Create Service Account**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable Google Sheets API
   - Create a service account
   - Download the JSON key file

3. **Share the Spreadsheet**:
   - Share your Google Sheet with the service account email

4. **Configure Environment**:
   Add the Google Sheets configuration to your `.env` file

## Usage

### Development Mode

Run the bot in development mode with auto-reload:
```bash
npm run dev
```

### Production Mode

1. Build the TypeScript code:
   ```bash
   npm run build
   ```

2. Run the compiled JavaScript:
   ```bash
   npm start
   ```

### Stopping the Bot

Press `Ctrl+C` to stop the bot gracefully.

## Message Format

### Regular Messages
Messages are stored in the following format:
```
2024-01-15T10:30:00Z | @username (ID: 123456789) | John Doe | -123456789 | text | Hello, world!
```

Format breakdown:
- `2024-01-15T10:30:00Z` - ISO timestamp
- `@username (ID: 123456789)` - Telegram username and user ID
- `John Doe` - User's first name
- `-123456789` - Chat ID
- `text` - Message type
- `Hello, world!` - Message content

### Expense Messages
Expenses are stored in CSV format:
```csv
Date,Amount,Description,Payer,Chat ID
2025-08-07,22.23,super dia,exe,-123456789
```

Format breakdown:
- `2025-08-07` - Date (YYYY-MM-DD)
- `22.23` - Amount in euros
- `super dia` - Expense description
- `exe` - Payer name/username
- `-123456789` - Chat ID

## Supported Message Types

### All Message Types (Stored in TXT)
- Text messages
- Photos
- Videos
- Documents
- Audio files
- Voice messages
- Animations
- Stickers
- Locations
- Venues
- Contacts
- Dice
- Polls
- Games
- System messages (member changes, title changes, etc.)

### Expense Messages (Stored in CSV)
- Messages in format `AMOUNT - DESCRIPTION - PAYER`
- Example: `22.23 - super dia - exe`

## File Structure

```
telegram-bot/
├── txt/
│   └── messages.txt          # All messages (expenses and non-expenses)
├── csv/
│   ├── expenses_2025-07.csv  # July expenses
│   ├── expenses_2025-08.csv  # August expenses
│   └── expenses_2025-09.csv  # September expenses
├── src/
│   ├── bot.ts               # Main bot application
│   ├── config.ts            # Configuration management
│   ├── csvStorage.ts        # CSV file storage operations
│   ├── errorHandler.ts      # Error handling and logging
│   ├── expenseParser.ts     # Expense message parsing
│   ├── fileStorage.ts       # TXT file storage operations
│   ├── googleSheets.ts      # Google Sheets integration
│   ├── index.ts             # Application entry point
│   └── messageParser.ts     # Message parsing logic
├── dist/                    # Compiled JavaScript files
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

## Error Handling

The bot includes basic error handling for:
- Invalid configuration
- File I/O errors
- Telegram API errors
- Message parsing errors
- Expense validation errors
- Google Sheets API errors
- Unhandled rejections and exceptions

Errors are logged to the console with timestamps and context information.

## Security Notes

- Never commit your `.env` file to version control
- Keep your bot token secure
- Only monitor chats you have permission to access
- Keep your Google Sheets service account key secure
- Consider adding rate limiting for production use

## Troubleshooting

### Common Issues

1. **Bot doesn't start**: Check your `.env` file for correct bot token and chat IDs
2. **No messages stored**: Ensure the bot is added to the monitored chats and has permission to read messages
3. **No expenses captured**: Check that messages use the exact format `AMOUNT - DESCRIPTION - PAYER`
4. **Permission errors**: Make sure the bot has the necessary permissions in the monitored chats
5. **Google Sheets sync fails**: Verify Google Sheets configuration and permissions

### Debug Mode

Enable debug logging by checking the console output for detailed information about:
- Bot startup process
- Message handling
- Expense parsing
- File operations
- Google Sheets sync
- Error conditions

### Expense Format Issues

If expenses aren't being captured:
- Check message format: `22.23 - super dia - exe`
- Ensure no extra spaces around the hyphens
- Verify the amount is a valid number
- Make sure description and payer are not empty

## License

ISC

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the console logs for error messages
3. Ensure all prerequisites are met
4. Verify your configuration
5. Check expense message format