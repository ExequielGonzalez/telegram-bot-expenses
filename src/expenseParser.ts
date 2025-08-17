import { Message } from 'telegraf/typings/core/types/typegram';

export interface Expense {
  date: string;        // YYYY-MM-DD format
  amount: number;      // Numeric value (e.g., 22.23)
  description: string; // Expense description
  payer: string;       // Payer name/username
  chatId: number;      // Source chat ID
  timestamp: string;   // Full ISO timestamp
}

export interface ParsedExpense {
  isValid: boolean;
  expense?: Expense;
  error?: string;
}

export function isExpenseMessage(text: string): boolean {
  // Check if message matches the exact format: "22.23 - super dia - exe"
  const expenseRegex = /^\d+\.\d+\s*-\s*.+\s*-\s*.+$/;
  return expenseRegex.test(text.trim());
}

export function parseExpenseMessage(message: Message, chatId: number): ParsedExpense {
  try {
    const text = getMessageText(message);
    if (!text) {
      return {
        isValid: false,
        error: 'No text found in message'
      };
    }

    if (!isExpenseMessage(text)) {
      return {
        isValid: false,
        error: 'Message does not match expense format'
      };
    }

    // Parse the format: "22.23 - super dia - exe"
    const parts = text.split('-').map(part => part.trim());
    
    if (parts.length !== 3) {
      return {
        isValid: false,
        error: 'Invalid expense format: expected 3 parts separated by "-"'
      };
    }

    const [amountStr, description, payer] = parts;

    // Parse amount
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      return {
        isValid: false,
        error: `Invalid amount: ${amountStr}`
      };
    }

    // Validate description
    if (!description || description.length === 0) {
      return {
        isValid: false,
        error: 'Description cannot be empty'
      };
    }

    // Validate payer
    if (!payer || payer.length === 0) {
      return {
        isValid: false,
        error: 'Payer cannot be empty'
      };
    }

    const user = message.from;
    if (!user) {
      return {
        isValid: false,
        error: 'No user information found in message'
      };
    }

    const timestamp = new Date().toISOString();
    const date = timestamp.split('T')[0]; // YYYY-MM-DD format

    const expense: Expense = {
      date,
      amount,
      description,
      payer,
      chatId,
      timestamp
    };

    return {
      isValid: true,
      expense
    };

  } catch (error) {
    return {
      isValid: false,
      error: `Error parsing expense: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

function getMessageText(message: Message): string | null {
  if ('text' in message && message.text) {
    return message.text;
  }
  return null;
}

export function formatExpenseForCSV(expense: Expense): string {
  const { date, amount, description, payer, chatId } = expense;
  return `"${date}","${amount}","${description}","${payer}","${chatId}"`;
}

export function getCSVHeader(): string {
  return '"Date","Amount","Description","Payer","Chat ID"';
}