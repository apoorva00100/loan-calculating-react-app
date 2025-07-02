import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calculator, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoanParams } from "@/types/loan";
import { currencies } from "@/lib/currency-utils";

const loanFormSchema = z.object({
  loanAmount: z.number().min(1000, "Loan amount must be at least 1,000"),
  interestRate: z.number().min(0.1).max(50, "Interest rate must be between 0.1% and 50%"),
  loanTerm: z.number().min(1, "Loan term must be at least 1"),
  termUnit: z.enum(["years", "months"]),
  extraPayment: z.number().min(0).optional(),
});

type LoanFormValues = z.infer<typeof loanFormSchema>;

interface LoanFormProps {
  currency: string;
  onCalculate: (params: LoanParams) => void;
  onCompare: () => void;
  isCalculating?: boolean;
}

export function LoanForm({ currency, onCalculate, onCompare, isCalculating }: LoanFormProps) {
  const form = useForm<LoanFormValues>({
    resolver: zodResolver(loanFormSchema),
    defaultValues: {
      loanAmount: 500000,
      interestRate: 7.5,
      loanTerm: 30,
      termUnit: "years",
      extraPayment: 0,
    },
  });

  const onSubmit = (values: LoanFormValues) => {
    const loanTermMonths = values.termUnit === "years" 
      ? values.loanTerm * 12 
      : values.loanTerm;

    const params: LoanParams = {
      loanAmount: values.loanAmount,
      interestRate: values.interestRate,
      loanTermMonths,
      extraPayment: values.extraPayment || 0,
    };

    onCalculate(params);
  };

  const currencySymbol = currencies[currency]?.symbol || "$";

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <Calculator className="h-6 w-6 text-primary" />
          Loan Calculator
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="loanAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Loan Amount {currencySymbol}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter loan amount"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="text-lg"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Interest Rate (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Enter interest rate"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="text-lg"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="loanTerm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Term</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Term"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          className="text-lg flex-1"
                        />
                      </FormControl>
                      <FormField
                        control={form.control}
                        name="termUnit"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="w-24">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="years">Years</SelectItem>
                              <SelectItem value="months">Months</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="extraPayment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Extra Monthly Payment (Optional) {currencySymbol}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Additional payment"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                        className="text-lg"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                type="submit" 
                className="flex-1" 
                disabled={isCalculating}
                size="lg"
              >
                <Calculator className="mr-2 h-4 w-4" />
                {isCalculating ? "Calculating..." : "Calculate Loan"}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1" 
                onClick={onCompare}
                size="lg"
              >
                <Scale className="mr-2 h-4 w-4" />
                Compare Banks
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
