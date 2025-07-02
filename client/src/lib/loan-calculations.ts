import { LoanParams, AmortizationEntry, LoanSummary } from "@/types/loan";

export const calculateMonthlyPayment = (
  principal: number,
  annualRate: number,
  months: number
): number => {
  if (annualRate === 0) {
    return principal / months;
  }
  
  const monthlyRate = annualRate / 100 / 12;
  const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                 (Math.pow(1 + monthlyRate, months) - 1);
  
  return payment;
};

export const generateAmortizationSchedule = (params: LoanParams): AmortizationEntry[] => {
  const { loanAmount, interestRate, loanTermMonths, extraPayment = 0 } = params;
  
  const monthlyRate = interestRate / 100 / 12;
  const regularPayment = calculateMonthlyPayment(loanAmount, interestRate, loanTermMonths);
  
  let remainingBalance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  const schedule: AmortizationEntry[] = [];
  
  let paymentNumber = 1;
  const startDate = new Date();
  
  while (remainingBalance > 0.01 && paymentNumber <= loanTermMonths * 2) { // Safety limit
    const paymentDate = new Date(startDate);
    paymentDate.setMonth(paymentDate.getMonth() + paymentNumber - 1);
    
    const interestPayment = remainingBalance * monthlyRate;
    let principalPayment = regularPayment - interestPayment + extraPayment;
    
    // Don't overpay on the last payment
    if (principalPayment > remainingBalance) {
      principalPayment = remainingBalance;
    }
    
    const actualPayment = interestPayment + principalPayment;
    remainingBalance -= principalPayment;
    cumulativeInterest += interestPayment;
    cumulativePrincipal += principalPayment;
    
    schedule.push({
      paymentNumber,
      paymentDate: paymentDate.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      }),
      paymentAmount: actualPayment,
      principalPayment,
      interestPayment,
      remainingBalance: Math.max(0, remainingBalance),
      cumulativeInterest,
      cumulativePrincipal,
    });
    
    paymentNumber++;
    
    if (remainingBalance <= 0.01) break;
  }
  
  return schedule;
};

export const calculateLoanSummary = (params: LoanParams): LoanSummary => {
  const { loanAmount, interestRate, loanTermMonths, extraPayment = 0 } = params;
  
  const regularSchedule = generateAmortizationSchedule({
    ...params,
    extraPayment: 0
  });
  
  const withExtraSchedule = extraPayment > 0 ? 
    generateAmortizationSchedule(params) : regularSchedule;
  
  const monthlyPayment = calculateMonthlyPayment(loanAmount, interestRate, loanTermMonths);
  
  const regularTotalInterest = regularSchedule.reduce((sum, entry) => sum + entry.interestPayment, 0);
  const extraTotalInterest = withExtraSchedule.reduce((sum, entry) => sum + entry.interestPayment, 0);
  
  const interestSavings = extraPayment > 0 ? regularTotalInterest - extraTotalInterest : 0;
  const timeSaved = extraPayment > 0 ? regularSchedule.length - withExtraSchedule.length : 0;
  
  return {
    monthlyPayment: monthlyPayment + extraPayment,
    totalInterest: extraTotalInterest,
    totalPayment: loanAmount + extraTotalInterest,
    payoffTime: withExtraSchedule.length,
    interestSavings,
    timeSaved,
  };
};

export const generateBalanceChartData = (schedule: AmortizationEntry[]) => {
  return schedule.map((entry, index) => ({
    month: index + 1,
    balance: entry.remainingBalance,
    principal: entry.cumulativePrincipal,
    interest: entry.cumulativeInterest,
  }));
};

export const generatePaymentBreakdownData = (summary: LoanSummary, loanAmount: number) => {
  return [
    {
      name: 'Principal',
      value: loanAmount,
      fill: '#10B981', // Green
    },
    {
      name: 'Interest',
      value: summary.totalInterest,
      fill: '#EF4444', // Red
    },
    ...(summary.interestSavings ? [{
      name: 'Interest Saved',
      value: summary.interestSavings,
      fill: '#F59E0B', // Orange
    }] : []),
  ];
};
