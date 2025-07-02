import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currencies } from "@/lib/currency-utils";

interface CurrencySelectorProps {
  value: string;
  onValueChange: (value: string) => void;
}

export function CurrencySelector({ value, onValueChange }: CurrencySelectorProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="w-[140px]">
        <SelectValue placeholder="Currency" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(currencies).map(([code, info]) => (
          <SelectItem key={code} value={code}>
            <span className="flex items-center gap-2">
              <span>{info.flag}</span>
              <span>{code} ({info.symbol})</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
