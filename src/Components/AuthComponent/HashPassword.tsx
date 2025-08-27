import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  email: string;
  hashedPassword: string;
  salt: string;
  createdAt: string;
}

export class PasswordManager {
  private static ACCOUNTS_KEY = 'user_accounts';

  // Tự viết hash function đơn giản (SHA-256 like)
  static simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    
    // Convert to positive hex string
    let result = (hash >>> 0).toString(16);
    while (result.length < 8) {
      result = '0' + result;
    }
    return result;
  }

  // Hash function an toàn hơn với nhiều vòng lặp
  static secureHash(input: string, iterations: number = 10000): string {
    let hash = input;
    
    for (let i = 0; i < iterations; i++) {
      // Thêm một số biến đổi phức tạp
      let tempHash = '';
      for (let j = 0; j < hash.length; j++) {
        const char = hash.charCodeAt(j);
        const transformed = (char * 31 + i) % 256;
        tempHash += String.fromCharCode(transformed);
      }
      hash = this.simpleHash(tempHash + i.toString());
    }
    
    return hash;
  }

  // Tạo salt ngẫu nhiên
  static generateSalt(): string {
    const timestamp = Date.now().toString();
    const random1 = Math.random().toString(36).substring(2);
    const random2 = Math.random().toString(36).substring(2);
    const combined = timestamp + random1 + random2;
    return this.simpleHash(combined);
  }

  // Mã hóa mật khẩu với salt
  static hashPassword(password: string, salt: string): string {
    try {
      const combined = password + salt + password; // Lặp password để tăng độ phức tạp
      return this.secureHash(combined);
    } catch (error) {
      console.error('Failed to hash password:', error);
      throw new Error('Failed to hash password');
    }
  }

  // Xác minh mật khẩu
  static verifyPassword(password: string, hashedPassword: string, salt: string): boolean {
    try {
      const hash = this.hashPassword(password, salt);
      return hash === hashedPassword;
    } catch (error) {
      console.error('Failed to verify password:', error);
      return false;
    }
  }

  // Đọc tài khoản từ AsyncStorage
  static async readAccounts(): Promise<User[]> {
    try {
      const data = await AsyncStorage.getItem(this.ACCOUNTS_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return [];
    } catch (error) {
      console.error('Error reading accounts:', error);
      return [];
    }
  }

  // Ghi tài khoản vào AsyncStorage
  static async writeAccounts(accounts: User[]): Promise<void> {
    try {
      await AsyncStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (error) {
      console.error('Error writing accounts:', error);
      throw new Error('Failed to save account');
    }
  }

  // Tạo tài khoản mới
  static async createAccount(email: string, password: string): Promise<{ success: boolean; message: string }> {
    try {
      const accounts = await this.readAccounts();
      
      // Kiểm tra email đã tồn tại
      const existingUser = accounts.find(user => user.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        return { success: false, message: 'Email already exists' };
      }

      // Tạo salt và mã hóa mật khẩu
      const salt = this.generateSalt();
      const hashedPassword = this.hashPassword(password, salt);

      // Tạo user mới
      const newUser: User = {
        email: email.toLowerCase(),
        hashedPassword,
        salt,
        createdAt: new Date().toISOString(),
      };

      accounts.push(newUser);
      await this.writeAccounts(accounts);

      console.log('Account created successfully for:', email);
      return { success: true, message: 'Account created successfully' };
    } catch (error) {
      console.error('Error creating account:', error);
      return { success: false, message: 'Failed to create account' };
    }
  }

  // Đăng nhập
  static async login(email: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const accounts = await this.readAccounts();
      console.log('Login attempt for:', email);
      console.log('Total accounts:', accounts.length);
      
      // Tìm user theo email
      const user = accounts.find(account => account.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        console.log('User not found');
        return { success: false, message: 'Invalid email or password' };
      }

      // Xác minh mật khẩu
      const isValidPassword = this.verifyPassword(password, user.hashedPassword, user.salt);
      if (!isValidPassword) {
        console.log('Invalid password');
        return { success: false, message: 'Invalid email or password' };
      }

      console.log('Login successful for:', email);
      return { success: true, message: 'Login successful', user };
    } catch (error) {
      console.error('Error during login:', error);
      return { success: false, message: 'Login failed' };
    }
  }

  // Lấy tất cả tài khoản (cho mục đích debug)
  static async getAllAccounts(): Promise<User[]> {
    return await this.readAccounts();
  }

  // Xóa tài khoản
  static async deleteAccount(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const accounts = await this.readAccounts();
      const filteredAccounts = accounts.filter(account => account.email.toLowerCase() !== email.toLowerCase());
      
      if (accounts.length === filteredAccounts.length) {
        return { success: false, message: 'Account not found' };
      }

      await this.writeAccounts(filteredAccounts);
      return { success: true, message: 'Account deleted successfully' };
    } catch (error) {
      console.error('Error deleting account:', error);
      return { success: false, message: 'Failed to delete account' };
    }
  }

  // Clear all accounts (for testing)
  static async clearAllAccounts(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.ACCOUNTS_KEY);
      console.log('All accounts cleared');
    } catch (error) {
      console.error('Error clearing accounts:', error);
    }
  }

  // Debug function - hiển thị tất cả accounts
  static async debugShowAllAccounts(): Promise<void> {
    try {
      const accounts = await this.readAccounts();
      console.log('=== DEBUG: ALL ACCOUNTS ===');
      console.log('Total accounts:', accounts.length);
      accounts.forEach((account, index) => {
        console.log(`Account ${index + 1}:`, {
          email: account.email,
          hashedPassword: account.hashedPassword.substring(0, 10) + '...',
          salt: account.salt.substring(0, 10) + '...',
          createdAt: account.createdAt
        });
      });
      console.log('=========================');
    } catch (error) {
      console.error('Error in debug function:', error);
    }
  }

  // Export data to JSON format (for testing)
  static async exportAccountsToJSON(): Promise<string> {
    try {
      const accounts = await this.readAccounts();
      return JSON.stringify(accounts, null, 2);
    } catch (error) {
      console.error('Error exporting accounts:', error);
      return '[]';
    }
  }
}
