from datetime import date, datetime, timedelta
from decimal import Decimal
from typing import NamedTuple

from sqlalchemy import Select, func, select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.order_status import OrderStatus


class DailyAggregateRow(NamedTuple):
    period: date
    order_count: int
    total_revenue: Decimal
    average_order_value: Decimal


class MonthlyAggregateRow(NamedTuple):
    period: str  # YYYY-MM
    order_count: int
    total_revenue: Decimal
    average_order_value: Decimal


# Note: This function is no longer used, but kept for reference
# Reports now query directly from Order table to avoid subquery issues
def _base_completed_orders_stmt() -> Select:
    # Include all orders (NEW, IN_PROGRESS, COMPLETED) for reporting
    # You can change this to filter only COMPLETED if needed
    # Select only essential columns to avoid issues with missing columns
    return select(
        Order.id,
        Order.created_at,
        Order.total_amount,
        Order.status,
    )


def get_daily_report_range(
    db: Session,
    *,
    start_date: date,
    end_date: date,
) -> list[DailyAggregateRow]:
    """
    Get daily report for date range with timezone-safe filtering.
    
    Uses datetime range filtering (start_of_day to end_of_day) instead of
    func.date() comparison for better timezone handling.
    """
    import logging
    logger = logging.getLogger(__name__)
    
    # Timezone-safe date range filtering
    # start_date: 00:00:00 of that day
    # end_date: 23:59:59.999999 of that day (inclusive)
    start_datetime = datetime.combine(start_date, datetime.min.time())
    # For end_date, we want to include the entire day, so use < (end_date + 1 day)
    end_datetime = datetime.combine(end_date, datetime.max.time())
    # Actually, use < (end_date + 1 day) at 00:00:00 for cleaner range
    end_datetime_exclusive = datetime.combine(
        end_date, datetime.min.time()
    ) + timedelta(days=1)
    
    logger.info(f"Daily report query: start_date={start_date}, end_date={end_date}")
    logger.info(f"  - start_datetime: {start_datetime}")
    logger.info(f"  - end_datetime_exclusive: {end_datetime_exclusive}")
    
    # Query directly from Order table to avoid subquery issues with missing columns
    period_expr = func.date(Order.created_at)
    
    stmt = (
        select(
            period_expr.label("period"),
            func.count(Order.id).label("order_count"),
            func.coalesce(func.sum(Order.total_amount), 0).label("total_revenue"),
        )
        .where(Order.created_at >= start_datetime)
        .where(Order.created_at < end_datetime_exclusive)
        .group_by(period_expr)
        .order_by(period_expr.asc())
    )
    
    logger.info(f"Executing query: {stmt}")
    result = db.execute(stmt)
    
    rows: list[DailyAggregateRow] = []
    row_count = 0
    for period, order_count, total_revenue in result:
        row_count += 1
        order_count_int = int(order_count)
        total_revenue_dec = Decimal(str(total_revenue)) if total_revenue else Decimal("0.00")
        average = (
            (total_revenue_dec / order_count_int)
            if order_count_int > 0
            else Decimal("0.00")
        )
        logger.info(f"  Row {row_count}: period={period}, count={order_count_int}, revenue={total_revenue_dec}, avg={average}")
        rows.append(
            DailyAggregateRow(
                period=period,
                order_count=order_count_int,
                total_revenue=total_revenue_dec,
                average_order_value=average,
            )
        )
    
    logger.info(f"Total rows returned: {len(rows)}")
    return rows


def _month_trunc_expression(engine: Engine):
    if engine.dialect.name == "sqlite":
        # Represent month period as first day of month string
        return func.strftime("%Y-%m-01", Order.created_at)
    return func.date_trunc("month", Order.created_at)


def get_monthly_report_range(
    db: Session,
    *,
    start: date,
    end: date,
) -> list[MonthlyAggregateRow]:
    engine: Engine = db.get_bind()
    month_expr = _month_trunc_expression(engine)

    stmt = (
        select(
            month_expr.label("period"),
            func.count(Order.id).label("order_count"),
            func.coalesce(func.sum(Order.total_amount), 0).label("total_revenue"),
        )
        .where(Order.created_at >= datetime.combine(start, datetime.min.time()))
        .where(Order.created_at <= datetime.combine(end, datetime.max.time()))
        .group_by(month_expr)
        .order_by(month_expr.asc())
    )

    rows: list[MonthlyAggregateRow] = []
    for period, order_count, total_revenue in db.execute(stmt):
        order_count_int = int(order_count)
        total_revenue_dec = Decimal(total_revenue)
        average = (
            (total_revenue_dec / order_count_int)
            if order_count_int > 0
            else Decimal("0.00")
        )

        if isinstance(period, str):
            period_str = period[:7]
        else:
            period_str = period.strftime("%Y-%m")

        rows.append(
            MonthlyAggregateRow(
                period=period_str,
                order_count=order_count_int,
                total_revenue=total_revenue_dec,
                average_order_value=average,
            )
        )
    return rows


