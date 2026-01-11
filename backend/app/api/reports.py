from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.db.deps_auth import require_admin
from app.schemas.report import (
    DailyReportResponse,
    DailyReportSeriesResponse,
    MonthlyReportResponse,
    MonthlyReportSeriesResponse,
)
from app.schemas.user import UserOut
from app.services import report as report_service

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get(
    "/daily",
    response_model=DailyReportResponse | DailyReportSeriesResponse,
)
def get_daily_reports(
    date: str | None = Query(default=None, alias="date"),
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_admin),
) -> DailyReportResponse | DailyReportSeriesResponse:
    """Get daily reports. Admin only."""
    import logging
    from fastapi import HTTPException, status
    
    logger = logging.getLogger(__name__)
    
    try:
        if not date and not (start_date and end_date):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Either 'date' or both 'start_date' and 'end_date' must be provided",
            )
        
        return report_service.get_daily_report(
            db,
            date_str=date,
            start_date_str=start_date,
            end_date_str=end_date,
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_daily_reports: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve daily report: {str(e)}",
        )


@router.get(
    "/monthly",
    response_model=MonthlyReportResponse | MonthlyReportSeriesResponse,
)
def get_monthly_reports(
    year: int | None = Query(default=None),
    month: int | None = Query(default=None),
    start_month: str | None = Query(default=None),
    end_month: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: UserOut = Depends(require_admin),
) -> MonthlyReportResponse | MonthlyReportSeriesResponse:
    """Get monthly reports. Admin only."""
    return report_service.get_monthly_report(
        db,
        year=year,
        month=month,
        start_month_str=start_month,
        end_month_str=end_month,
    )


