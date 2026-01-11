from datetime import date

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.services import report as report_service


def test_daily_service_invalid_date_format(db_session: Session) -> None:
    with pytest.raises(HTTPException):
        report_service.get_daily_report(
            db_session,
            date_str="2025/01/01",
            start_date_str=None,
            end_date_str=None,
        )


def test_daily_service_start_after_end(db_session: Session) -> None:
    with pytest.raises(HTTPException):
        report_service.get_daily_report(
            db_session,
            date_str=None,
            start_date_str="2025-01-10",
            end_date_str="2025-01-01",
        )


def test_monthly_service_invalid_month_format(db_session: Session) -> None:
    with pytest.raises(HTTPException):
        report_service.get_monthly_report(
            db_session,
            year=None,
            month=None,
            start_month_str="2025/01",
            end_month_str="2025-02",
        )


def test_monthly_service_start_after_end(db_session: Session) -> None:
    with pytest.raises(HTTPException):
        report_service.get_monthly_report(
            db_session,
            year=None,
            month=None,
            start_month_str="2025-02",
            end_month_str="2025-01",
        )


