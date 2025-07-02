import { useQuery } from "@tanstack/react-query";
import { Building2, Star, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bank } from "@shared/schema";
import { formatCurrency, getCurrencyByCountry, detectUserCountry } from "@/lib/currency-utils";

interface BankComparisonProps {
  currency: string;
  onBankSelect?: (bank: Bank) => void;
}

export function BankComparison({ currency, onBankSelect }: BankComparisonProps) {
  const userCountry = detectUserCountry();
  
  const { data: banks, isLoading } = useQuery<Bank[]>({
    queryKey: ["/api/banks", userCountry],
    queryFn: async () => {
      const response = await fetch(`/api/banks?country=${userCountry}`);
      if (!response.ok) throw new Error("Failed to fetch banks");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card className="sticky top-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Building2 className="h-5 w-5 text-primary" />
            Popular Banks Comparison
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const sortedBanks = banks?.sort((a, b) => {
    if (a.isBestRate && !b.isBestRate) return -1;
    if (!a.isBestRate && b.isBestRate) return 1;
    if (a.isPopular && !b.isPopular) return -1;
    if (!a.isPopular && b.isPopular) return 1;
    return parseFloat(a.interestRate) - parseFloat(b.interestRate);
  }) || [];

  return (
    <Card className="sticky top-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Building2 className="h-5 w-5 text-primary" />
          Popular Banks Comparison
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedBanks.slice(0, 4).map((bank) => (
          <div
            key={bank.id}
            className="border border-gray-200 rounded-lg p-4 hover:border-primary transition-colors cursor-pointer"
            onClick={() => onBankSelect?.(bank)}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-secondary">{bank.name}</h4>
              <div className="flex gap-1">
                {bank.isBestRate && (
                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                    <Trophy className="w-3 h-3 mr-1" />
                    Best Rate
                  </Badge>
                )}
                {bank.isPopular && (
                  <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                    <Star className="w-3 h-3 mr-1" />
                    Popular
                  </Badge>
                )}
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Interest Rate:</span>
                <span className={`font-medium ${bank.isBestRate ? 'text-green-600' : ''}`}>
                  {bank.interestRate}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Processing Fee:</span>
                <span>{formatCurrency(parseFloat(bank.processingFee), bank.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span>Max Tenure:</span>
                <span>{bank.maxTenureYears} years</span>
              </div>
            </div>
          </div>
        ))}
        
        <Button variant="outline" className="w-full" size="sm">
          View All Banks
        </Button>
      </CardContent>
    </Card>
  );
}
