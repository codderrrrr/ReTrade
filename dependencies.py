from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

import models, schemas, repositories, services
from database import get_db
from config import settings

# 1. SETUP OAUTH2 SCHEME
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


# ==========================================
# 2. SERVICE FACTORIES (Dependency Injection)
# ==========================================

def get_auth_service() -> services.AuthService:
    return services.AuthService()

def get_financial_service(db: Session = Depends(get_db)) -> services.FinancialService:
    return services.FinancialService(
        user_repo=repositories.UserRepository(db),
        tx_repo=repositories.TransactionRepository(db),
        auth_service=get_auth_service()
    )

def get_user_service(db: Session = Depends(get_db)) -> services.UserService:
    return services.UserService(
        user_repo=repositories.UserRepository(db),
        auth_service=get_auth_service(),
        admin_repo=repositories.AdminRepository(db) # Added so users can submit tickets
    )

def get_market_service(db: Session = Depends(get_db)) -> services.MarketService:
    return services.MarketService(
        prop_repo=repositories.PropertyRepository(db),
        order_repo=repositories.OrderRepository(db),
        portfolio_repo=repositories.PortfolioRepository(db),
        user_repo=repositories.UserRepository(db),
        tx_repo=repositories.TransactionRepository(db),
        auth_service=get_auth_service(),
        financial_service=get_financial_service(db) # <--- ADDED THIS
    )

def get_admin_service(db: Session = Depends(get_db)) -> services.AdminService:
    return services.AdminService(
        admin_repo=repositories.AdminRepository(db),
        prop_repo=repositories.PropertyRepository(db),
        user_repo=repositories.UserRepository(db),
        financial_service=get_financial_service(db), # <--- ADDED THIS (Fixes missing arg 1)
        portfolio_repo=repositories.PortfolioRepository(db) # <--- ADDED THIS (Fixes missing arg 2)
    )

# ==========================================
# 3. AUTHENTICATION CORE
# ==========================================

async def get_current_user(
    token: str = Depends(oauth2_scheme), 
    db: Session = Depends(get_db)
) -> models.User:
    """
    Validates the JWT token and retrieves the user.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        role: str = payload.get("role")
        
        if email is None:
            raise credentials_exception
            
        token_data = schemas.TokenData(email=email, role=role)
        
    except JWTError:
        raise credentials_exception
    
    user_repo = repositories.UserRepository(db)
    user = user_repo.get_by_email(email=token_data.email)
    
    if user is None:
        raise credentials_exception
        
    return user

async def get_current_active_user(
    current_user: models.User = Depends(get_current_user)
) -> models.User:
    if current_user.status == models.UserStatus.BANNED:
        raise HTTPException(status_code=403, detail="Account is BANNED. Please contact support.")
    if current_user.status == models.UserStatus.DELETED:
        raise HTTPException(status_code=400, detail="User account is deleted")
    return current_user

# ==========================================
# 4. ROLE-BASED AUTHORIZATION
# ==========================================

async def get_current_agent(
    current_user: models.User = Depends(get_current_active_user)
) -> models.User:
    if current_user.role != models.UserRole.AGENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Operation restricted to Real Estate Agents"
        )
    return current_user

async def get_current_admin(
    current_user: models.User = Depends(get_current_active_user)
) -> models.User:
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Operation restricted to Administrators"
        )
    return current_user