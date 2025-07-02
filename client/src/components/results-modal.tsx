import { useState } from "react";
import { X, Download, Share, Save, ChartLine, Table, Calendar, PiggyBank, Clock, DollarSign } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { LoanSummary, AmortizationEntry } from "@/types/loan";
import { formatCurrency, formatNumber } from "@/lib/currency-utils";
import { generateBalanceChartData, generatePaymentBreakdownData } from "@/lib/loan-calculations";

interface ResultsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: LoanSummary;
  amortizationSchedule: AmortizationEntry[];
  loanAmount: number;
  currency: string;
}

export function ResultsModal({ 
  open, 
  onOpenChange, 
  summary, 
  amortizationSchedule, 
  loanAmount, 
  currency 
}: ResultsModalProps) {
  const [activeTab, setActiveTab] = useState("overview");
  
  const balanceChartData = generateBalanceChartData(amortizationSchedule);
  const paymentBreakdownData = generatePaymentBreakdownData(summary, loanAmount);

  const handleShare = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('amount', loanAmount.toString());
    url.searchParams.set('rate', (summary.monthlyPayment * summary.payoffTime - loanAmount).toString());
    url.searchParams.set('term', summary.payoffTime.toString());
    
    if (navigator.share) {
      navigator.share({
        title: 'Loan Calculation Results',
        text: `Monthly Payment: ${formatCurrency(summary.monthlyPayment, currency)}`,
        url: url.toString(),
      });
    } else {
      navigator.clipboard.writeText(url.toString());
      // You could add a toast notification here
    }
  };

  const handleSave = () => {
    const data = {
      summary,
      amortizationSchedule,
      loanAmount,
      currency,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(`loan-calculation-${Date.now()}`, JSON.stringify(data));
    // You could add a toast notification here
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-2xl">
            <ChartLine className="h-6 w-6 text-primary" />
            Loan Analysis Results
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-hidden">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="gradient-primary text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">Monthly Payment</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(summary.monthlyPayment, currency)}
                    </p>
                  </div>
                  <Calendar className="h-8 w-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="gradient-green text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">
                      {summary.interestSavings ? 'Interest Savings' : 'Total Interest'}
                    </p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(
                        summary.interestSavings || summary.totalInterest, 
                        currency
                      )}
                    </p>
                  </div>
                  <PiggyBank className="h-8 w-8 text-green-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="gradient-purple text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm">
                      {summary.timeSaved ? 'Time Saved' : 'Payoff Time'}
                    </p>
                    <p className="text-2xl font-bold">
                      {summary.timeSaved ? 
                        `${(summary.timeSaved / 12).toFixed(1)} years` : 
                        `${(summary.payoffTime / 12).toFixed(1)} years`
                      }
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="gradient-orange text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100 text-sm">Total Cost</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(summary.totalPayment, currency)}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-orange-200" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="charts">Charts</TabsTrigger>
              <TabsTrigger value="schedule">Schedule</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Loan Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span>Principal Amount:</span>
                      <span className="font-semibold">{formatCurrency(loanAmount, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Monthly Payment:</span>
                      <span className="font-semibold">{formatCurrency(summary.monthlyPayment, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Interest:</span>
                      <span className="font-semibold text-red-600">{formatCurrency(summary.totalInterest, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Amount:</span>
                      <span className="font-semibold">{formatCurrency(summary.totalPayment, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Payoff Time:</span>
                      <span className="font-semibold">{summary.payoffTime} months ({(summary.payoffTime / 12).toFixed(1)} years)</span>
                    </div>
                    {summary.interestSavings && summary.interestSavings > 0 && (
                      <>
                        <div className="flex justify-between text-green-600">
                          <span>Interest Savings:</span>
                          <span className="font-semibold">{formatCurrency(summary.interestSavings, currency)}</span>
                        </div>
                        <div className="flex justify-between text-green-600">
                          <span>Time Saved:</span>
                          <span className="font-semibold">{summary.timeSaved} months ({(summary.timeSaved! / 12).toFixed(1)} years)</span>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Payment Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={paymentBreakdownData}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            dataKey="value"
                            label={({ name, value }) => `${name}: ${formatCurrency(value, currency)}`}
                          >
                            {paymentBreakdownData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => formatCurrency(Number(value), currency)} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="charts" className="space-y-4">
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Loan Balance Over Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={balanceChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            dataKey="month" 
                            label={{ value: 'Payment Number', position: 'insideBottom', offset: -10 }} 
                          />
                          <YAxis 
                            tickFormatter={(value) => formatNumber(value)}
                            label={{ value: 'Amount', angle: -90, position: 'insideLeft' }} 
                          />
                          <Tooltip 
                            formatter={(value, name) => [
                              formatCurrency(Number(value), currency), 
                              name === 'balance' ? 'Remaining Balance' : 
                              name === 'principal' ? 'Cumulative Principal' : 'Cumulative Interest'
                            ]}
                            labelFormatter={(month) => `Payment ${month}`}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="balance" 
                            stroke="#ef4444" 
                            strokeWidth={2}
                            name="Remaining Balance"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="principal" 
                            stroke="#10b981" 
                            strokeWidth={2}
                            name="Cumulative Principal"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="interest" 
                            stroke="#f59e0b" 
                            strokeWidth={2}
                            name="Cumulative Interest"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="schedule" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Table className="h-5 w-5 text-primary" />
                    Amortization Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96 custom-scrollbar">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Payment #
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Payment
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Principal
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Interest
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Balance
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {amortizationSchedule.map((entry) => (
                            <tr key={entry.paymentNumber} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {entry.paymentNumber}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {entry.paymentDate}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatCurrency(entry.paymentAmount, currency)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                                {formatCurrency(entry.principalPayment, currency)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                                {formatCurrency(entry.interestPayment, currency)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {formatCurrency(entry.remainingBalance, currency)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <Button className="flex-1" size="lg">
              <Download className="mr-2 h-4 w-4" />
              Download PDF Report
            </Button>
            <Button variant="outline" className="flex-1" onClick={handleShare} size="lg">
              <Share className="mr-2 h-4 w-4" />
              Share Results
            </Button>
            <Button variant="outline" className="flex-1" onClick={handleSave} size="lg">
              <Save className="mr-2 h-4 w-4" />
              Save to Profile
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
