import { CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';

type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <CreditCard className="h-8 w-8 text-primary" />
      <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
        PayNow
      </h1>
    </div>
  );
}
