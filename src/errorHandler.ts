export class ErrorHandler {
  static logError(error: Error, context?: string): void {
    const timestamp = new Date().toISOString();
    const errorMessage = `[${timestamp}] ERROR${context ? ` in ${context}` : ''}: ${error.message}`;
    const errorStack = error.stack ? `\nStack: ${error.stack}` : '';
    
    console.error(errorMessage, errorStack);
  }

  static logWarning(message: string, context?: string): void {
    const timestamp = new Date().toISOString();
    const warningMessage = `[${timestamp}] WARNING${context ? ` in ${context}` : ''}: ${message}`;
    
    console.warn(warningMessage);
  }

  static logInfo(message: string, context?: string): void {
    const timestamp = new Date().toISOString();
    const infoMessage = `[${timestamp}] INFO${context ? ` in ${context}` : ''}: ${message}`;
    
    console.log(infoMessage);
  }

  static async handleAsyncOperation<T>(
    operation: () => Promise<T>,
    context: string,
    errorMessage?: string
  ): Promise<T | null> {
    try {
      const result = await operation();
      this.logInfo(`Operation completed successfully in ${context}`, context);
      return result;
    } catch (error) {
      const errorMsg = errorMessage || `Operation failed in ${context}`;
      this.logError(error as Error, context);
      return null;
    }
  }

  static handleSyncOperation<T>(
    operation: () => T,
    context: string,
    errorMessage?: string
  ): T | null {
    try {
      const result = operation();
      this.logInfo(`Operation completed successfully in ${context}`, context);
      return result;
    } catch (error) {
      const errorMsg = errorMessage || `Operation failed in ${context}`;
      this.logError(error as Error, context);
      return null;
    }
  }

  static createSafeWrapper<T extends (...args: any[]) => any>(
    fn: T,
    context: string
  ): (...args: Parameters<T>) => Promise<ReturnType<T> | null> {
    return async (...args: Parameters<T>): Promise<ReturnType<T> | null> => {
      try {
        const result = await fn(...args);
        this.logInfo(`Function ${fn.name} executed successfully in ${context}`, context);
        return result;
      } catch (error) {
        this.logError(error as Error, `${context}.${fn.name}`);
        return null;
      }
    };
  }
}

export default ErrorHandler;