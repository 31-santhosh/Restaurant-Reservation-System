from fastapi import APIRouter, Query, HTTPException
from typing import Optional
import services.table_service as table_service

router = APIRouter(prefix="/tables", tags=["tables"])


@router.get("/")
def get_all_tables():
    tables = table_service.get_all_tables()
    return {"tables": tables}


@router.get("/restaurants")
def get_restaurants():
    restaurants = table_service.get_restaurants()
    return {"restaurants": restaurants}


@router.get("/available")
def check_availability(
    date: str = Query(...),
    start_time: str = Query(...),
    end_time: str = Query(...),
    party_size: int = Query(...),
    restaurant_id: Optional[int] = Query(None),
):
    tables = table_service.get_available_tables(date, start_time, end_time, party_size, restaurant_id)
    return {"tables": tables}
