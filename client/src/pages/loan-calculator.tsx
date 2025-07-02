import { useState, useEffect } from "react";
import { Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LoanForm } from "@/components/loan-form";
import { BankComparison } from "@/components/bank-comparison";
import { ResultsModal } from "@/components/results-modal";
import { CurrencySelector } from "@/components/currency-selector";
import { LoanParams, LoanSummary, AmortizationEntry } from "@/types/loan";
import { calculateLoanSummary, generateAmortizationSchedule } from "@/lib/loan-calculations";
import { formatCurrency, detectUserCountry, getCurrencyByCountry } from "@/lib/currency-utils";
import { Bank } from "@shared/schema";

export default function LoanCalculator() {
  const { toast } = useToast();
  const [currency, setCurrency] = useState(() => {
    const savedCurrency = localStorage.getItem('loan-calculator-currency');
    if (savedCurrency) return savedCurrency;
    
    const userCountry = detectUserCountry();
    return getCurrencyByCountry(userCountry);
  });
  
  const [loanParams, setLoanParams] = useState<LoanParams | null>(null);
  const [summary, setSummary] = useState<LoanSummary | null>(null);
  const [amortizationSchedule, setAmortizationSchedule] = useState<AmortizationEntry[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [showQuickSummary, setShowQuickSummary] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  // Load saved data from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem('loan-calculator-data');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        if (data.loanParams) {
          handleCalculate(data.loanParams);
        }
      } catch (error) {
        console.warn('Failed to load saved loan data:', error);
      }
    }

    // Load from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const amount = urlParams.get('amount');
    const rate = urlParams.get('rate');
    const term = urlParams.get('term');
    
    if (amount && rate && term) {
      const params: LoanParams = {
        loanAmount: parseFloat(amount),
        interestRate: parseFloat(rate),
        loanTermMonths: parseInt(term),
        extraPayment: 0,
      };
      handleCalculate(params);
    }
  }, []);

  // Save currency to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('loan-calculator-currency', currency);
  }, [currency]);

  const handleCalculate = async (params: LoanParams) => {
    setIsCalculating(true);
    
    try {
      // Simulate a small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const calculatedSummary = calculateLoanSummary(params);
      const schedule = generateAmortizationSchedule(params);
      
      setLoanParams(params);
      setSummary(calculatedSummary);
      setAmortizationSchedule(schedule);
      setShowQuickSummary(true);
      setShowResults(true);
      
      // Save to localStorage
      localStorage.setItem('loan-calculator-data', JSON.stringify({
        loanParams: params,
        summary: calculatedSummary,
        timestamp: new Date().toISOString(),
      }));
      
      toast({
        title: "Calculation Complete!",
        description: `Monthly payment: ${formatCurrency(calculatedSummary.monthlyPayment, currency)}`,
      });
    } catch (error) {
      toast({
        title: "Calculation Error",
        description: "Failed to calculate loan details. Please check your inputs.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const handleCompare = () => {
    toast({
      title: "Bank Comparison",
      description: "Select a bank from the comparison panel to see detailed rates and terms.",
    });
  };

  const handleBankSelect = (bank: Bank) => {
    if (loanParams) {
      const newParams = {
        ...loanParams,
        interestRate: parseFloat(bank.interestRate),
      };
      handleCalculate(newParams);
      
      toast({
        title: "Bank Selected",
        description: `Calculating with ${bank.name}'s interest rate of ${bank.interestRate}%`,
      });
    }
  };

  const handleShare = async () => {
    if (!loanParams || !summary) return;
    
    const url = new URL(window.location.href);
    url.searchParams.set('amount', loanParams.loanAmount.toString());
    url.searchParams.set('rate', loanParams.interestRate.toString());
    url.searchParams.set('term', loanParams.loanTermMonths.toString());
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Loan Calculator Results',
          text: `Monthly Payment: ${formatCurrency(summary.monthlyPayment, currency)}`,
          url: url.toString(),
        });
      } else {
        await navigator.clipboard.writeText(url.toString());
        toast({
          title: "Link Copied!",
          description: "Share this link to show your loan calculation results.",
        });
      }
    } catch (error) {
      console.warn('Sharing failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="text-2xl mr-3">🧮</div>
              <h1 className="text-xl font-bold text-secondary">Loan Calculator Pro</h1>
            </div>
            <div className="flex items-center space-x-4">
              <CurrencySelector value={currency} onValueChange={setCurrency} />
              {summary && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="text-primary hover:text-blue-800"
                >
                  <Share className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Calculator Form */}
          <div className="lg:col-span-2">
            <LoanForm
              currency={currency}
              onCalculate={handleCalculate}
              onCompare={handleCompare}
              isCalculating={isCalculating}
            />

            {/* Quick Summary */}
            {showQuickSummary && summary && (
              <Card className="mt-8 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-secondary mb-4 flex items-center">
                    <div className="text-primary mr-3">📊</div>
                    Quick Summary
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-primary">
                        {formatCurrency(summary.monthlyPayment, currency)}
                      </div>
                      <div className="text-sm text-gray-600">Monthly Payment</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(summary.totalInterest, currency)}
                      </div>
                      <div className="text-sm text-gray-600">Total Interest</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {formatCurrency(summary.totalPayment, currency)}
                      </div>
                      <div className="text-sm text-gray-600">Total Payment</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {(summary.payoffTime / 12).toFixed(1)} years
                      </div>
                      <div className="text-sm text-gray-600">Payoff Time</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Bank Comparison */}
          <div className="lg:col-span-1">
            <BankComparison currency={currency} onBankSelect={handleBankSelect} />
          </div>
        </div>
      </main>

      {/* Results Modal */}
      {summary && loanParams && (
        <ResultsModal
          open={showResults}
          onOpenChange={setShowResults}
          summary={summary}
          amortizationSchedule={amortizationSchedule}
          loanAmount={loanParams.loanAmount}
          currency={currency}
        />
      )}
    </div>
  );
}
