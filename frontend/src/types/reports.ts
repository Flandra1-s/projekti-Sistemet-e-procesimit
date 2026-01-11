export interface DailyReportItem {
  period: string; // YYYY-MM-DD
  order_count: number;
  total_revenue: string;
  average_order_value: string;
}

export interface DailyReportResponse extends DailyReportItem {}

export interface DailyReportSeriesResponse {
  items: DailyReportItem[];
}

export interface MonthlyReportItem {
  period: string; // YYYY-MM
  order_count: number;
  total_revenue: string;
  average_order_value: string;
}

export interface DailyBreakdownItem {
  date: string; // YYYY-MM-DD
  order_count: number;
  revenue: number;
}

export interface MonthlyReportResponse {
  year: number;
  month: number;
  total_orders: number;
  total_revenue: number;
  average_order_value: number;
  daily_breakdown: DailyBreakdownItem[];
}

export interface MonthlyReportSeriesResponse {
  items: MonthlyReportItem[];
}

export interface ReportKpis {
  orderCount: number;
  totalRevenue: number;
  averageOrderValue: number;
}

