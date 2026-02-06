"use client";

import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Transaction } from "@/lib/types";
import { CardIcon } from "./icons";
import { CheckCircle } from "lucide-react";

type TransactionHistoryProps = {
  transactions: Transaction[];
};

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
        <CardDescription>A record of your recent payments.</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-border py-12 text-center">
            <p className="text-muted-foreground">No transactions yet.</p>
            <p className="text-sm text-muted-foreground">Your successful payments will appear here.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>Card</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium">
                    ${transaction.amount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                       <CardIcon brand={transaction.cardBrand} className="hidden sm:block"/>
                      <span>
                        <span className="capitalize hidden sm:inline">{transaction.cardBrand}</span>
                        <span className="sm:hidden capitalize">{transaction.cardBrand.substring(0,4)}</span>
                        {transaction.cardLast4 ? ` ending in ${transaction.cardLast4}`: ''}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {format(transaction.date, "PPpp")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={transaction.status === 'Success' ? 'default' : 'destructive'} className={transaction.status === 'Success' ? 'bg-accent text-accent-foreground hover:bg-green-300' : ''}>
                       <CheckCircle className="mr-1 h-3 w-3" />
                       {transaction.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
