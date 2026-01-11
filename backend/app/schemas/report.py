from datetime import date
from decimal import Decimal

from pydantic import BaseModel, field_serializer


class DailyReportItem(BaseModel):
    period: date
    order_count: int
    total_revenue: Decimal
    average_order_value: Decimal

    @field_serializer("total_revenue", "average_order_value")
    def serialize_decimal(self, value: Decimal) -> float:
        """Serialize Decimal to float for JSON compatibility"""
        return float(value)


class DailyReportResponse(DailyReportItem):
    pass


class DailyReportSeriesResponse(BaseModel):
    items: list[DailyReportItem]


class MonthlyReportItem(BaseModel):
    period: str  # YYYY-MM
    order_count: int
    total_revenue: Decimal
    average_order_value: Decimal

    @field_serializer("total_revenue", "average_order_value")
    def serialize_decimal(self, value: Decimal) -> float:
        """Serialize Decimal to float for JSON compatibility"""
        return float(value)


class DailyBreakdownItem(BaseModel):
    date: date
    order_count: int
    revenue: Decimal

    @field_serializer("revenue")
    def serialize_revenue(self, value: Decimal) -> float:
        """Serialize Decimal to float for JSON compatibility"""
        return float(value)


class MonthlyReportResponse(BaseModel):
    year: int
    month: int
    total_orders: int
    total_revenue: Decimal
    average_order_value: Decimal
    daily_breakdown: list[DailyBreakdownItem]

    @field_serializer("total_revenue", "average_order_value")
    def serialize_decimal(self, value: Decimal) -> float:
        """Serialize Decimal to float for JSON compatibility"""
        return float(value)


class MonthlyReportSeriesResponse(BaseModel):
    items: list[MonthlyReportItem]


