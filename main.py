from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routes import auth_router, common_router, investor_router, agent_router, admin_router
from config import settings

# 1. Create Database Tables
# Creates all tables defined in models.py if they don't exist
Base.metadata.create_all(bind=engine)

# 2. Initialize App
app = FastAPI(
    title="House Trade Stock Market",
    description="A platform for tokenized real estate trading with Agent/Admin negotiation.",
    version="2.0.0",
    debug=settings.DEBUG_MODE
)

# 3. CORS Middleware
# Allows the HTML files (served from file:// or localhost) to hit the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Include Routers
app.include_router(auth_router)
app.include_router(common_router)
app.include_router(investor_router)
app.include_router(agent_router)
app.include_router(admin_router)

# 5. Root endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to ReTrade API", 
        "docs": "/docs",
        "redoc": "/redoc"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)