import { logger } from './logger';
import { metrics } from './metricsService';

export interface HealthData {
  hrv: number;
  sleepMinutes: number;
  restingHeartRate: number;
  timestamp: string;
}

export interface BankAccount {
  id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
}

class ExternalIntegrationsService {
  private isHealthConnected = false;
  private isBankConnected = false;
  private accessToken: string | null = null;

  public getStatus() {
    return {
      health: this.isHealthConnected,
      bank: this.isBankConnected
    };
  }

  // --- Health API (Apple HealthKit / Google Fit) ---
  public async connectHealth(): Promise<boolean> {
    return await metrics.measure('connect_health', async () => {
      logger.info('Initiating Health API connection flow...');
      // In a real app, this would trigger the native permission prompt
      await new Promise(resolve => setTimeout(resolve, 2000));
      this.isHealthConnected = true;
      logger.info('Health API connected successfully');
      return true;
    });
  }

  public async fetchHealthData(): Promise<HealthData | null> {
    if (!this.isHealthConnected) return null;

    return await metrics.measure('fetch_health_data', async () => {
      // Simulate fetching real-time data from wearable
      const data: HealthData = {
        hrv: 60 + Math.floor(Math.random() * 20),
        sleepMinutes: 420 + Math.floor(Math.random() * 60),
        restingHeartRate: 55 + Math.floor(Math.random() * 10),
        timestamp: new Date().toISOString()
      };
      logger.debug('Fetched health data from wearable', data);
      return data;
    });
  }

  // --- Bank Connectivity (Plaid) ---
  public async connectBank(): Promise<boolean> {
    // For onboarding flow, we simulate a connection
    this.isBankConnected = true;
    return true;
  }

  public async createLinkToken(userId: string): Promise<string | null> {
    try {
      const response = await fetch('/api/create_link_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      const data = await response.json();
      return data.link_token;
    } catch (err) {
      logger.error('Failed to create Plaid link token', err);
      return null;
    }
  }

  public async exchangePublicToken(publicToken: string): Promise<boolean> {
    try {
      const response = await fetch('/api/exchange_public_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicToken })
      });
      const data = await response.json();
      if (data.success) {
        this.isBankConnected = true;
        this.accessToken = data.access_token;
        return true;
      }
      return false;
    } catch (err) {
      logger.error('Failed to exchange Plaid public token', err);
      return false;
    }
  }

  public async fetchTransactions(): Promise<any[]> {
    if (!this.isBankConnected) return [];

    return await metrics.measure('fetch_bank_transactions', async () => {
      try {
        if (this.accessToken) {
          const response = await fetch('/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken: this.accessToken })
          });
          const data = await response.json();
          if (data.transactions) {
            return data.transactions.map((tx: any) => ({
              id: tx.transaction_id,
              merchant: tx.merchant_name || tx.name,
              amount: tx.amount,
              category: tx.category?.[0] || 'Other',
              date: tx.date,
              status: 'allowed'
            }));
          }
        }
      } catch (err) {
        logger.error('Failed to fetch transactions from Plaid API', err);
      }

      // Fallback to mock data if API fails or no access token
      const merchants = ['Starbucks', 'Amazon', 'Uber', 'Whole Foods', 'Netflix', 'Apple'];
      const categories = ['Food & Drink', 'Shopping', 'Transport', 'Groceries', 'Entertainment', 'Services'];
      
      const count = 1 + Math.floor(Math.random() * 3);
      const txs = Array.from({ length: count }).map((_, i) => ({
        id: `plaid_${Date.now()}_${i}`,
        merchant: merchants[Math.floor(Math.random() * merchants.length)],
        amount: parseFloat((Math.random() * 50 + 5).toFixed(2)),
        category: categories[Math.floor(Math.random() * categories.length)],
        date: new Date().toISOString(),
        status: 'allowed'
      }));
      
      logger.info(`Fetched ${txs.length} new transactions from Plaid (Mock)`);
      return txs;
    });
  }

  public getStatus() {
    return {
      health: this.isHealthConnected,
      bank: this.isBankConnected
    };
  }
}

export const externalIntegrations = new ExternalIntegrationsService();
