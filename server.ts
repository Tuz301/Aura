import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';

// Plaid configuration
const plaidConfig = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID || '',
      'PLAID-SECRET': process.env.PLAID_SECRET || '',
    },
  },
});
const plaidClient = new PlaidApi(plaidConfig);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ data: { status: "ok" } });
  });

  // Plaid: Create Link Token
  app.post('/api/create_link_token', async (req, res) => {
    try {
      const { userId } = req.body;
      const response = await plaidClient.linkTokenCreate({
        user: { client_user_id: userId },
        client_name: 'Aura',
        products: [Products.Transactions],
        country_codes: [CountryCode.Us],
        language: 'en',
      });
      res.json(response.data);
    } catch (error: any) {
      console.error('Plaid Link Token Error:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to create link token' });
    }
  });

  // Plaid: Exchange Public Token
  app.post('/api/exchange_public_token', async (req, res) => {
    try {
      const { publicToken } = req.body;
      const response = await plaidClient.itemPublicTokenExchange({
        public_token: publicToken,
      });
      // In a real app, you'd store access_token and item_id in Firestore securely
      // For this demo, we'll just return it (NOT SECURE for production, but okay for this sandbox)
      res.json({ success: true, item_id: response.data.item_id, access_token: response.data.access_token });
    } catch (error: any) {
      console.error('Plaid Exchange Error:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to exchange token' });
    }
  });

  // Plaid: Fetch Transactions
  app.post('/api/transactions', async (req, res) => {
    try {
      const { accessToken } = req.body;
      const response = await plaidClient.transactionsGet({
        access_token: accessToken,
        start_date: '2023-01-01',
        end_date: new Date().toISOString().split('T')[0],
      });
      res.json({ transactions: response.data.transactions });
    } catch (error: any) {
      console.error('Plaid Transactions Error:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  app.get("/api/sample", (req, res) => {
    res.json({
      data: {
        message: "Aura Bio-Financial Co-Pilot API is active",
        timestamp: new Date().toISOString(),
      },
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
