import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

const currencySchema = z.object({
  from: z.string(),
  to: z.string(),
  amount: z.number()
});

const exchangeRates: Record<string, number> = {
  USD: 1,
  INR: 83.12,
  GBP: 0.79,
  EUR: 0.92,
  JPY: 149.50
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get banks by country
  app.get("/api/banks", async (req, res) => {
    try {
      const country = req.query.country as string;
      const banks = await storage.getBanksByCountry(country);
      res.json(banks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch banks" });
    }
  });

  // Get all banks
  app.get("/api/banks/all", async (req, res) => {
    try {
      const banks = await storage.getAllBanks();
      res.json(banks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch banks" });
    }
  });

  // Currency conversion
  app.post("/api/currency/convert", async (req, res) => {
    try {
      const { from, to, amount } = currencySchema.parse(req.body);
      
      const fromRate = exchangeRates[from];
      const toRate = exchangeRates[to];
      
      if (!fromRate || !toRate) {
        return res.status(400).json({ error: "Unsupported currency" });
      }
      
      const convertedAmount = (amount / fromRate) * toRate;
      
      res.json({
        from,
        to,
        originalAmount: amount,
        convertedAmount,
        rate: toRate / fromRate
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Get exchange rates
  app.get("/api/currency/rates", async (req, res) => {
    try {
      res.json(exchangeRates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exchange rates" });
    }
  });

  // Save loan calculation
  app.post("/api/calculations", async (req, res) => {
    try {
      const calculation = await storage.saveLoanCalculation(req.body);
      res.json(calculation);
    } catch (error) {
      res.status(500).json({ error: "Failed to save calculation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
