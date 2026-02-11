export type TransactionStatus = 'listed' | 'sold';

export type SalesPlatform = 'Vinted' | 'eBay' | 'Leboncoin' | 'StockX' | 'Goat' | 'Vestiaire' | 'Autre';

export interface Transaction {
  id: string;
  name: string;
  category: string;
  platform?: SalesPlatform; // Where it is listed or sold
  buyPrice: number;
  buyShipping: number; // Cost of shipping to acquire the item
  sellPrice: number; // Target price if listed, actual price if sold
  sellFees: number; // Platform fees + Shipping to buyer (if paid by seller)
  status: TransactionStatus;
  dateListed: string; // ISO Date
  dateSold?: string; // ISO Date
  lotId?: string; // ID to group items belonging to the same lot
  lotName?: string; // Name of the lot (e.g., "Vide Grenier 12/05")
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: 'Abonnement' | 'Fournitures' | 'Transport' | 'Autre';
}

export interface DashboardStats {
  totalRevenue: number;
  grossProfit: number; // Profit from items only
  netProfit: number; // Profit minus expenses
  totalExpenses: number;
  totalInvested: number;
  itemsSold: number;
  itemsListed: number;
  roi: number;
}
