import fs from 'fs';
import path from 'path';
import { Expense } from './expenseParser';
import ErrorHandler from './errorHandler';

export class CSVStorage {
  private csvDirectory: string;

  constructor(csvDirectory: string = './csv') {
    this.csvDirectory = csvDirectory;
    this.ensureDirectoryExists();
  }

  private ensureDirectoryExists(): void {
    try {
      if (!fs.existsSync(this.csvDirectory)) {
        fs.mkdirSync(this.csvDirectory, { recursive: true });
      }
    } catch (error) {
      ErrorHandler.logError(error as Error, 'CSVStorage.ensureDirectoryExists');
      throw error;
    }
  }

  private getMonthlyFileName(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `expenses_${year}-${month}.csv`;
  }

  private getMonthlyFilePath(): string {
    const fileName = this.getMonthlyFileName();
    return path.join(this.csvDirectory, fileName);
  }

  async storeExpense(expense: Expense): Promise<void> {
    try {
      const filePath = this.getMonthlyFilePath();
      const fileExists = await this.fileExists(filePath);
      const csvLine = this.formatExpenseForCSV(expense);

      if (!fileExists) {
        await this.createFileWithHeader(filePath);
      }

      await this.appendToFile(filePath, csvLine + '\n');
      
      ErrorHandler.logInfo(
        `Expense stored: €${expense.amount} - ${expense.description} by ${expense.payer}`,
        'CSVStorage.storeExpense'
      );

    } catch (error) {
      ErrorHandler.logError(error as Error, 'CSVStorage.storeExpense');
      throw error;
    }
  }

  private formatExpenseForCSV(expense: Expense): string {
    const { date, amount, description, payer, chatId } = expense;
    return `"${date}","${amount}","${description}","${payer}","${chatId}"`;
  }

  private async fileExists(filePath: string): Promise<boolean> {
    return new Promise((resolve) => {
      fs.access(filePath, fs.constants.F_OK, (err) => {
        resolve(!err);
      });
    });
  }

  private async createFileWithHeader(filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const header = '"Date","Amount","Description","Payer","Chat ID"\n';
      
      fs.writeFile(filePath, header, 'utf8', (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  private async appendToFile(filePath: string, content: string): Promise<void> {
    return new Promise((resolve, reject) => {
      fs.appendFile(filePath, content, 'utf8', (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async getMonthlyExpenses(): Promise<Expense[]> {
    try {
      const filePath = this.getMonthlyFilePath();
      
      if (!(await this.fileExists(filePath))) {
        return [];
      }

      return new Promise((resolve, reject) => {
        fs.readFile(filePath, 'utf8', (err, data) => {
          if (err) {
            reject(err);
            return;
          }

          const lines = data.split('\n').filter(line => {
            const trimmed = line.trim();
            return trimmed && !trimmed.includes('"Date","Amount","Description","Payer","Chat ID"');
          });

          const expenses: Expense[] = [];
          
          for (const line of lines) {
            try {
              const expense = this.parseCSVLine(line);
              if (expense) {
                expenses.push(expense);
              }
            } catch (error) {
              ErrorHandler.logWarning(`Failed to parse CSV line: ${line}`, 'CSVStorage.getMonthlyExpenses');
            }
          }

          resolve(expenses);
        });
      });
    } catch (error) {
      ErrorHandler.logError(error as Error, 'CSVStorage.getMonthlyExpenses');
      return [];
    }
  }

  private parseCSVLine(line: string): Expense | null {
    try {
      // Remove quotes and split by commas
      const cleanLine = line.replace(/^"|"$/g, '').replace(/""/g, '"');
      const parts = cleanLine.split('","');
      
      if (parts.length !== 5) {
        return null;
      }

      const [date, amountStr, description, payer, chatIdStr] = parts.map(part => part.trim());

      const amount = parseFloat(amountStr);
      if (isNaN(amount)) {
        return null;
      }

      const chatId = parseInt(chatIdStr);
      if (isNaN(chatId)) {
        return null;
      }

      return {
        date,
        amount,
        description,
        payer,
        chatId,
        timestamp: `${date}T00:00:00.000Z` // Reconstruct timestamp
      };
    } catch (error) {
      ErrorHandler.logError(error as Error, 'CSVStorage.parseCSVLine');
      return null;
    }
  }

  async getExpenseSummary(): Promise<{
    totalExpenses: number;
    totalAmount: number;
    averageAmount: number;
    expenseCount: number;
  }> {
    try {
      const expenses = await this.getMonthlyExpenses();
      
      if (expenses.length === 0) {
        return {
          totalExpenses: 0,
          totalAmount: 0,
          averageAmount: 0,
          expenseCount: 0
        };
      }

      const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      const averageAmount = totalAmount / expenses.length;

      return {
        totalExpenses: expenses.length,
        totalAmount,
        averageAmount,
        expenseCount: expenses.length
      };
    } catch (error) {
      ErrorHandler.logError(error as Error, 'CSVStorage.getExpenseSummary');
      return {
        totalExpenses: 0,
        totalAmount: 0,
        averageAmount: 0,
        expenseCount: 0
      };
    }
  }

  async clearMonthlyFile(): Promise<void> {
    try {
      const filePath = this.getMonthlyFilePath();
      await this.createFileWithHeader(filePath);
    } catch (error) {
      ErrorHandler.logError(error as Error, 'CSVStorage.clearMonthlyFile');
      throw error;
    }
  }

  async getAllCSVFiles(): Promise<string[]> {
    try {
      return new Promise((resolve, reject) => {
        fs.readdir(this.csvDirectory, (err, files) => {
          if (err) {
            reject(err);
            return;
          }

          const csvFiles = files
            .filter(file => file.startsWith('expenses_') && file.endsWith('.csv'))
            .sort()
            .reverse(); // Most recent first

          resolve(csvFiles);
        });
      });
    } catch (error) {
      ErrorHandler.logError(error as Error, 'CSVStorage.getAllCSVFiles');
      return [];
    }
  }
}