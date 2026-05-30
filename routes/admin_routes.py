from fastapi import APIRouter, Depends, HTTPException
from middlewares.auth_middleware import require_admin
import services.auth_service as auth_service
import services.reservation_service as reservation_service

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users")
def get_users(admin=Depends(require_admin)):
    users = auth_service.get_all_users()
    return {"users": users}


@router.delete("/users/{user_id}")
def delete_user(user_id: int, admin=Depends(require_admin)):
    deleted = auth_service.delete_user(user_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found.")
    return {"message": "User and related reservations removed."}


@router.get("/reservations")
def get_reservations(admin=Depends(require_admin)):
    reservations = reservation_service.get_all_reservations()
    return {"reservations": reservations}
