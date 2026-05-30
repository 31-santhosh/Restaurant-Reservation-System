from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from middlewares.auth_middleware import get_current_user
import services.reservation_service as reservation_service

router = APIRouter(prefix="/user", tags=["user"])


class ReservationRequest(BaseModel):
    table_id: int
    date: str
    start_time: str
    end_time: str


@router.get("/bookings")
def get_bookings(user=Depends(get_current_user)):
    bookings = reservation_service.get_user_reservations(user["id"])
    return {"bookings": bookings}


@router.post("/reservation", status_code=201)
def create_reservation(body: ReservationRequest, user=Depends(get_current_user)):
    try:
        start_time = f"{body.date}T{body.start_time}:00"
        end_time = f"{body.date}T{body.end_time}:00"
        reservation = reservation_service.create_reservation(body.table_id, user["id"], start_time, end_time)
        return {"reservation": reservation}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.put("/reservation/{reservation_id}")
def update_reservation(reservation_id: int, body: ReservationRequest, user=Depends(get_current_user)):
    existing = reservation_service.get_reservation_by_id(reservation_id)
    if not existing or existing["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Reservation not found or access denied.")
    try:
        start_time = f"{body.date}T{body.start_time}:00"
        end_time = f"{body.date}T{body.end_time}:00"
        updated = reservation_service.update_reservation(reservation_id, start_time, end_time)
        return {"reservation": updated}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/reservation/{reservation_id}")
def delete_reservation(reservation_id: int, user=Depends(get_current_user)):
    existing = reservation_service.get_reservation_by_id(reservation_id)
    if not existing or existing["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Reservation not found or access denied.")
    deleted = reservation_service.delete_reservation(reservation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Reservation not found.")
    return {"message": "Reservation removed."}
