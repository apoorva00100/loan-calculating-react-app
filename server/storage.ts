import { users, banks, loanCalculations, type User, type InsertUser, type Bank, type LoanCalculation, type InsertLoanCalculation } from "@shared/schema";
import { bankData } from "./data/banks";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getBanksByCountry(country?: string): Promise<Bank[]>;
  getAllBanks(): Promise<Bank[]>;
  saveLoanCalculation(calculation: InsertLoanCalculation): Promise<LoanCalculation>;
  getLoanCalculationsByUser(userId: number): Promise<LoanCalculation[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private banks: Map<number, Bank>;
  private loanCalculations: Map<number, LoanCalculation>;
  private currentUserId: number;
  private currentBankId: number;
  private currentCalculationId: number;

  constructor() {
    this.users = new Map();
    this.banks = new Map();
    this.loanCalculations = new Map();
    this.currentUserId = 1;
    this.currentBankId = 1;
    this.currentCalculationId = 1;
    
    // Initialize with bank data
    this.initializeBanks();
  }

  private initializeBanks() {
    bankData.forEach(bankInfo => {
      const bank: Bank = {
        id: this.currentBankId++,
        ...bankInfo
      };
      this.banks.set(bank.id, bank);
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getBanksByCountry(country?: string): Promise<Bank[]> {
    const allBanks = Array.from(this.banks.values());
    if (!country) return allBanks;
    return allBanks.filter(bank => bank.country === country);
  }

  async getAllBanks(): Promise<Bank[]> {
    return Array.from(this.banks.values());
  }

  async saveLoanCalculation(calculation: InsertLoanCalculation): Promise<LoanCalculation> {
    const id = this.currentCalculationId++;
    const loanCalculation: LoanCalculation = {
      id,
      loanAmount: calculation.loanAmount,
      interestRate: calculation.interestRate,
      loanTermMonths: calculation.loanTermMonths,
      extraPayment: calculation.extraPayment ?? "0",
      currency: calculation.currency ?? "USD",
      userId: calculation.userId ?? null,
      createdAt: new Date(),
    };
    this.loanCalculations.set(id, loanCalculation);
    return loanCalculation;
  }

  async getLoanCalculationsByUser(userId: number): Promise<LoanCalculation[]> {
    return Array.from(this.loanCalculations.values())
      .filter(calc => calc.userId === userId);
  }
}

export const storage = new MemStorage();
