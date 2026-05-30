from fastapi import APIRouter
from pydantic import BaseModel
import services.auth_service as auth_service
from middlewares.auth_middleware import create_token

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


@router.post("/login")
def login(body: LoginRequest):
    if not body.email or not body.password:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Email and password are required.")
    user = auth_service.login_user(body.email, body.password)
    if not user:
        from fastapi import HTTPException
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    token = create_token(user["id"], user["role"])
    return {"user": user, "token": token}


@router.post("/register", status_code=201)
def register(body: RegisterRequest):
    from fastapi import HTTPException
    if not body.name or not body.email or not body.password:
        raise HTTPException(status_code=400, detail="Name, email and password are required.")
    existing = auth_service.find_user_by_email(body.email)
    if existing:
        raise HTTPException(status_code=409, detail="Email is already registered.")
    user = auth_service.create_user(body.name, body.email, body.password)
    token = create_token(user["id"], user["role"])
    return {"user": user, "token": token}
