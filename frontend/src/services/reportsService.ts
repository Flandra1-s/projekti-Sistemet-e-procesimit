import api from './api';
import type {
  DailyReportResponse,
  DailyReportSeriesResponse,
  MonthlyReportResponse,
  MonthlyReportSeriesResponse,
} from '../types/reports';

export const reportsService = {
  async getDailyReport(
    date?: string,
    startDate?: string,
    endDate?: string
  ): Promise<DailyReportResponse | DailyReportSeriesResponse> {
    const params: Record<string, string> = {};
    if (date) params.date = date;
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    
    const response = await api.get<DailyReportResponse | DailyReportSeriesResponse>(
      '/reports/daily',
      { params: Object.keys(params).length > 0 ? params : undefined }
    );
    return response.data;
  },

  async getMonthlyReport(
    year?: number,
    month?: number,
    startMonth?: string,
    endMonth?: string
  ): Promise<MonthlyReportResponse | MonthlyReportSeriesResponse> {
    const params: Record<string, string | number> = {};
    if (year !== undefined) params.year = year;
    if (month !== undefined) params.month = month;
    if (startMonth) params.start_month = startMonth;
    if (endMonth) params.end_month = endMonth;
    
    const response = await api.get<MonthlyReportResponse | MonthlyReportSeriesResponse>(
      '/reports/monthly',
      { params: Object.keys(params).length > 0 ? params : undefined }
    );
    return response.data;
  },
};
