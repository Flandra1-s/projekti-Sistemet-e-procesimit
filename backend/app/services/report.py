from datetime import date, datetime, timedelta
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import report as report_repo
from app.schemas.report import (
    DailyBreakdownItem,
    DailyReportItem,
    DailyReportResponse,
    DailyReportSeriesResponse,
    MonthlyReportItem,
    MonthlyReportResponse,
    MonthlyReportSeriesResponse,
)


def _parse_date(value: str, field_name: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid {field_name} format, expected YYYY-MM-DD",
        )


def _parse_month(value: str, field_name: str) -> date:
    try:
        year_str, month_str = value.split("-")
        year = int(year_str)
        month = int(month_str)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid {field_name} format, expected YYYY-MM",
        )

    if not (2000 <= year <= 2100):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Year must be between 2000 and 2100",
        )
    if not (1 <= month <= 12):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Month must be between 1 and 12",
        )

    return date(year=year, month=month, day=1)


def get_daily_report(
    db: Session,
    *,
    date_str: str | None,
    start_date_str: str | None,
    end_date_str: str | None,
) -> DailyReportResponse | DailyReportSeriesResponse:
    if date_str and (start_date_str or end_date_str):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either 'date' or 'start_date'/'end_date', not both",
        )

    if date_str:
        import logging
        logger = logging.getLogger(__name__)
        
        target_date = _parse_date(date_str, "date")
        logger.info(f"Daily report requested for date: {target_date}")
        
        rows = report_repo.get_daily_report_range(
            db, start_date=target_date, end_date=target_date
        )
        
        logger.info(f"Query returned {len(rows)} rows for date {target_date}")
        
        if rows:
            row = rows[0]
            logger.info(f"Report data: count={row.order_count}, revenue={row.total_revenue}, avg={row.average_order_value}")
        else:
            logger.info(f"No orders found for date {target_date}, returning zeros")
            row = report_repo.DailyAggregateRow(
                period=target_date,
                order_count=0,
                total_revenue=0,
                average_order_value=0,
            )
        from decimal import Decimal
        
        # Ensure Decimal values are properly converted
        total_revenue = Decimal(str(row.total_revenue)) if row.total_revenue else Decimal("0.00")
        avg_value = Decimal(str(row.average_order_value)) if row.average_order_value else Decimal("0.00")
        
        return DailyReportResponse(
            period=row.period,
            order_count=row.order_count,
            total_revenue=total_revenue,
            average_order_value=avg_value,
        )

    if not (start_date_str and end_date_str):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Either 'date' or both 'start_date' and 'end_date' must be provided",
        )

    start_date = _parse_date(start_date_str, "start_date")
    end_date = _parse_date(end_date_str, "end_date")

    if start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_date must be before or equal to end_date",
        )

    rows = report_repo.get_daily_report_range(
        db, start_date=start_date, end_date=end_date
    )
    items = [
        DailyReportItem(
            period=row.period,
            order_count=row.order_count,
            total_revenue=row.total_revenue,
            average_order_value=row.average_order_value,
        )
        for row in rows
    ]
    return DailyReportSeriesResponse(items=items)


def get_monthly_report(
    db: Session,
    *,
    year: int | None,
    month: int | None,
    start_month_str: str | None,
    end_month_str: str | None,
) -> MonthlyReportResponse | MonthlyReportSeriesResponse:
    if (year or month) and (start_month_str or end_month_str):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either 'year'/'month' or 'start_month'/'end_month', not both",
        )

    if year is not None or month is not None:
        if year is None or month is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="'year' and 'month' must be provided together",
            )
        if not (2000 <= year <= 2100):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Year must be between 2000 and 2100",
            )
        if not (1 <= month <= 12):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Month must be between 1 and 12",
            )

        # Calculate date range for the month
        # start: first day of the month
        start = date(year=year, month=month, day=1)
        # end: last day of the month (inclusive)
        if month == 12:
            end = date(year=year + 1, month=1, day=1) - timedelta(days=1)
        else:
            end = date(year=year, month=month + 1, day=1) - timedelta(days=1)

        # Get daily breakdown for the month
        daily_rows = report_repo.get_daily_report_range(db, start_date=start, end_date=end)
        
        # Calculate totals from daily breakdown
        total_orders = sum(row.order_count for row in daily_rows)
        total_revenue = sum(row.total_revenue for row in daily_rows)
        average_order_value = (
            total_revenue / total_orders if total_orders > 0 else Decimal("0.00")
        )

        # Build daily breakdown list
        daily_breakdown = [
            DailyBreakdownItem(
                date=row.period,
                order_count=row.order_count,
                revenue=row.total_revenue,
            )
            for row in daily_rows
        ]

        return MonthlyReportResponse(
            year=year,
            month=month,
            total_orders=total_orders,
            total_revenue=total_revenue,
            average_order_value=average_order_value,
            daily_breakdown=daily_breakdown,
        )

    if not (start_month_str and end_month_str):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Either ('year' and 'month') or both 'start_month' and 'end_month' must be provided",
        )

    start = _parse_month(start_month_str, "start_month")
    end = _parse_month(end_month_str, "end_month")

    if start > end:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_month must be before or equal to end_month",
        )

    rows = report_repo.get_monthly_report_range(db, start=start, end=end)
    items = [
        MonthlyReportItem(
            period=row.period,
            order_count=row.order_count,
            total_revenue=row.total_revenue,
            average_order_value=row.average_order_value,
        )
        for row in rows
    ]
    return MonthlyReportSeriesResponse(items=items)


