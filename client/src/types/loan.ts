export interface LoanParams {
  loanAmount: number;
  interestRate: number;
  loanTermMonths: number;
  extraPayment?: number;
}

export interface AmortizationEntry {
  paymentNumber: number;
  paymentDate: string;
  paymentAmount: number;
  principalPayment: number;
  interestPayment: number;
  remainingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface LoanSummary {
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
  payoffTime: number; // in months
  interestSavings?: number;
  timeSaved?: number; // in months
}

export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  flag: string;
}

export interface ConversionResult {
  from: string;
  to: string;
  originalAmount: number;
  convertedAmount: number;
  rate: number;
}
