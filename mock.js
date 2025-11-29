import { subDays } from "date-fns";

export const mockBudgets = [
  { id: "groceries", name: "Groceries", limit: 40000, spent: 26000 },
  { id: "transport", name: "Transport", limit: 15000, spent: 9000 },
  { id: "entertainment", name: "Fun", limit: 12000, spent: 4500 },
];

export const mockTransactions = [
  {
    id: "1",
    direction: "expense",
    category: "groceries",
    amount: 5600,
    note: "Market run",
    occurredAt: subDays(new Date(), 1).toISOString(),
    source: "manual",
  },
  {
    id: "2",
    direction: "income",
    category: "salary",
    amount: 250000,
    note: "Monthly pay",
    occurredAt: subDays(new Date(), 3).toISOString(),
    source: "manual",
  },
  {
    id: "3",
    direction: "expense",
    category: "transport",
    amount: 2300,
    note: "Taxi ride",
    occurredAt: subDays(new Date(), 2).toISOString(),
    source: "sms",
  },
];

