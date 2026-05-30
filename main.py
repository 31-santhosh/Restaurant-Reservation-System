import os
import sys

# Ensure project root is on the Python path
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from config.db import init_db
from routes.auth_routes import router as auth_router
from routes.table_routes import router as table_router
from routes.user_routes import router as user_router
from routes.admin_routes import router as admin_router

load_dotenv()

app = FastAPI(title="Restaurant Reservation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialise database on startup
@app.on_event("startup")
def startup():
    try:
        init_db()
    except Exception as e:
        print(f"Database initialization failed: {e}")
        sys.exit(1)


# Routers
app.include_router(auth_router)
app.include_router(table_router)
app.include_router(user_router)
app.include_router(admin_router)


@app.get("/")
def root():
    return {"message": "Restaurant Reservation API is running."}


if __name__ == "__main__":
    import uvicorn
    PORT = int(os.getenv("PORT", 5000))
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)
