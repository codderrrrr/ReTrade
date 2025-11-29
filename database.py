from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from config import settings

# 1. Create the SQLAlchemy Engine
# pool_pre_ping=True is critical for MySQL to prevent "server has gone away" errors
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True, 
    pool_recycle=3600, # Recycle connections every hour
    echo=settings.DEBUG_MODE # Log SQL queries if in debug mode
)

# 2. Create the Session Factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 3. Define the Base
# Note: In Phase 2 you saw `Base = declarative_base()`. 
# Ideally, models.py should import this `Base` from here to ensure all models 
# are registered to the same Base instance for migrations (Alembic) to work.
Base = declarative_base()

def get_db():
    """
    Dependency Injection for FastAPI Routes.
    Creates a new DB session for each request and closes it after the request finishes.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()