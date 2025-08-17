import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import config from './config';
import ErrorHandler from './errorHandler';

export interface GoogleSheetConfig {
  email: string;
  key: string;
  spreadsheetId: string;
  sheetName: string;
}

export class GoogleSheetsIntegration {
  private doc: GoogleSpreadsheet;
  private config: GoogleSheetConfig;

  constructor(config: GoogleSheetConfig) {
    this.config = config;
    this.doc = new GoogleSpreadsheet(config.spreadsheetId);
  }

  async authenticate(): Promise<void> {
    try {
      const serviceAccountAuth = new JWT({
        email: this.config.email,
        key: this.config.key,
        scopes: [
          'https://www.googleapis.com/auth/spreadsheets',
          'https://www.googleapis.com/auth/drive'
        ],
      });

      await this.doc.useServiceAccountAuth(serviceAccountAuth);
      await this.doc.loadInfo();
      
      ErrorHandler.logInfo('Google Sheets authentication successful', 'GoogleSheetsIntegration.authenticate');
    } catch (error) {
      ErrorHandler.logError(error as Error, 'GoogleSheetsIntegration.authenticate');
      throw error;
    }
  }

  async appendExpense(expense: {
    date: string;
    amount: number;
    description: string;
    payer: string;
    chatId: number;
  }): Promise<void> {
    try {
      await this.authenticate();
      
      const sheet = this.doc.sheetsByTitle[this.config.sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${this.config.sheetName}" not found`);
      }

      await sheet.addRow({
        Date: expense.date,
        Amount: expense.amount,
        Description: expense.description,
        Payer: expense.payer,
        'Chat ID': expense.chatId,
      });

      ErrorHandler.logInfo(
        `Expense synced to Google Sheets: €${expense.amount} - ${expense.description}`,
        'GoogleSheetsIntegration.appendExpense'
      );
    } catch (error) {
      ErrorHandler.logError(error as Error, 'GoogleSheetsIntegration.appendExpense');
      throw error;
    }
  }

  async getExpenses(): Promise<any[]> {
    try {
      await this.authenticate();
      
      const sheet = this.doc.sheetsByTitle[this.config.sheetName];
      if (!sheet) {
        throw new Error(`Sheet "${this.config.sheetName}" not found`);
      }

      const rows = await sheet.getRows();
      return rows.map((row: any) => ({
        date: row.get('Date'),
        amount: parseFloat(row.get('Amount') || '0'),
        description: row.get('Description'),
        payer: row.get('Payer'),
        chatId: parseInt(row.get('Chat ID') || '0'),
      }));
    } catch (error) {
      ErrorHandler.logError(error as Error, 'GoogleSheetsIntegration.getExpenses');
      return [];
    }
  }

  async createSheetIfNotExists(): Promise<void> {
    try {
      await this.authenticate();
      
      if (!this.doc.sheetsByTitle[this.config.sheetName]) {
        await this.doc.addSheet({
          title: this.config.sheetName,
          headerValues: ['Date', 'Amount', 'Description', 'Payer', 'Chat ID'],
        });
        
        ErrorHandler.logInfo(
          `Created new sheet "${this.config.sheetName}"`,
          'GoogleSheetsIntegration.createSheetIfNotExists'
        );
      }
    } catch (error) {
      ErrorHandler.logError(error as Error, 'GoogleSheetsIntegration.createSheetIfNotExists');
      throw error;
    }
  }
}

// Factory function to create Google Sheets integration
export function createGoogleSheetsIntegration(sheetConfig?: GoogleSheetConfig): GoogleSheetsIntegration {
  const config = sheetConfig || {
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '',
    key: process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '',
    spreadsheetId: process.env.GOOGLE_SPREADSHEET_ID || '',
    sheetName: process.env.GOOGLE_SHEET_NAME || 'Expenses',
  };

  if (!config.email || !config.key || !config.spreadsheetId) {
    ErrorHandler.logWarning(
      'Google Sheets configuration incomplete. Set environment variables or provide config.',
      'createGoogleSheetsIntegration'
    );
    throw new Error('Google Sheets configuration incomplete');
  }

  return new GoogleSheetsIntegration(config);
}