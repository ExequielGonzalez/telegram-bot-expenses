import fs from 'fs';
import path from 'path';
import { ParsedMessage } from './messageParser';

export class FileStorage {
  private outputFile: string;

  constructor(outputFile: string = './txt/messages.txt') {
    this.outputFile = outputFile;
  }

  async storeMessage(parsedMessage: ParsedMessage): Promise<void> {
    try {
      const formattedMessage = this.formatMessageForStorage(parsedMessage);
      const fileExists = await this.fileExists(this.outputFile);

      if (!fileExists) {
        await this.createFileWithHeader(this.outputFile);
      }

      await this.appendToFile(this.outputFile, formattedMessage + '\n');
    } catch (error) {
      console.error('Error storing message:', error);
      throw error;
    }
  }

  private formatMessageForStorage(parsedMessage: ParsedMessage): string {
    const { timestamp, username, firstName, userId, chatId, messageText, messageType } = parsedMessage;
    
    return `${timestamp} | @${username} (ID: ${userId}) | ${firstName} | ${chatId} | ${messageType} | ${messageText}`;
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
      const header = `Telegram Messages Log
Created: ${new Date().toISOString()}
Format: Timestamp | Username (ID) | First Name | Chat ID | Message Type | Message Content
====================================================================================================\n`;
      
      fs.writeFile(filePath, header, (err) => {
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

  async getStoredMessages(): Promise<string[]> {
    try {
      if (!(await this.fileExists(this.outputFile))) {
        return [];
      }

      return new Promise((resolve, reject) => {
        fs.readFile(this.outputFile, 'utf8', (err, data) => {
          if (err) {
            reject(err);
          } else {
            const lines = data.split('\n').filter(line => line.trim() && !line.includes('Telegram Messages Log'));
            resolve(lines);
          }
        });
      });
    } catch (error) {
      console.error('Error reading stored messages:', error);
      return [];
    }
  }

  async clearFile(): Promise<void> {
    try {
      await this.createFileWithHeader(this.outputFile);
    } catch (error) {
      console.error('Error clearing file:', error);
      throw error;
    }
  }
}