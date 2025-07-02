import { pgTable, text, serial, integer, boolean, decimal, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const loanCalculations = pgTable("loan_calculations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  loanAmount: decimal("loan_amount", { precision: 15, scale: 2 }).notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  loanTermMonths: integer("loan_term_months").notNull(),
  extraPayment: decimal("extra_payment", { precision: 15, scale: 2 }).default("0"),
  currency: text("currency").notNull().default("USD"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const banks = pgTable("banks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(),
  currency: text("currency").notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  processingFee: decimal("processing_fee", { precision: 15, scale: 2 }).notNull(),
  maxTenureYears: integer("max_tenure_years").notNull(),
  minLoanAmount: decimal("min_loan_amount", { precision: 15, scale: 2 }).notNull(),
  maxLoanAmount: decimal("max_loan_amount", { precision: 15, scale: 2 }).notNull(),
  isPopular: boolean("is_popular").default(false),
  isBestRate: boolean("is_best_rate").default(false),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertLoanCalculationSchema = createInsertSchema(loanCalculations).omit({
  id: true,
  createdAt: true,
});

export const insertBankSchema = createInsertSchema(banks).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type LoanCalculation = typeof loanCalculations.$inferSelect;
export type InsertLoanCalculation = z.infer<typeof insertLoanCalculationSchema>;
export type Bank = typeof banks.$inferSelect;
export type InsertBank = z.infer<typeof insertBankSchema>;
