from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

import schemas, models, services, dependencies
from models import UserRole, PropertyStatus, UserStatus, RequestStatus

# ==========================================
# 1. AUTH ROUTER (Public)
# ==========================================
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

@auth_router.post("/signup", response_model=schemas.UserPublic)
def signup(
    user_data: schemas.UserCreate,
    user_service: services.UserService = Depends(dependencies.get_user_service)
):
    return user_service.register_user(user_data)

@auth_router.post("/login", response_model=schemas.Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    user_service: services.UserService = Depends(dependencies.get_user_service),
    auth_service: services.AuthService = Depends(dependencies.get_auth_service)
):
    user = user_service.authenticate_user(schemas.UserLogin(email=form_data.username, password=form_data.password))
    
    access_token = auth_service.create_access_token(
        data={"sub": user.email, "role": user.role}
    )
    return {"access_token": access_token, "token_type": "bearer"}

@auth_router.post("/suspension-appeal")
def appeal_suspension(
    appeal: schemas.SuspensionAppeal,
    current_user: models.User = Depends(dependencies.get_current_user), # Gets user even if banned
    service: services.UserService = Depends(dependencies.get_user_service)
):
    if current_user.status != models.UserStatus.BANNED:
        raise HTTPException(status_code=400, detail="User is not suspended")
    return service.submit_suspension_appeal(current_user, appeal.message)

# ==========================================
# 2. COMMON ROUTER (Shared)
# ==========================================
common_router = APIRouter(tags=["Common"])

@common_router.get("/users/me", response_model=schemas.UserProfile)
def read_users_me(current_user: models.User = Depends(dependencies.get_current_active_user)):
    return current_user

@common_router.get("/market", response_model=List[schemas.PropertyResponse])
def explore_market(
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    # Only show Approved properties to the public
    return service.prop_repo.get_all(status=PropertyStatus.APPROVED)

@common_router.post("/wallet/add", response_model=schemas.TransactionResponse)
def add_funds(
    funds: schemas.AddFunds,
    current_user: models.User = Depends(dependencies.get_current_active_user),
    service: services.FinancialService = Depends(dependencies.get_financial_service)
):
    service.add_funds(current_user.id, funds.amount)
    return service.tx_repo.get_user_transactions(current_user.id)[0]

@common_router.post("/wallet/withdraw", response_model=schemas.WithdrawalRequestResponse)
def withdraw_funds(
    request: schemas.WithdrawFunds,
    current_user: models.User = Depends(dependencies.get_current_active_user),
    service: services.FinancialService = Depends(dependencies.get_financial_service)
):
    return service.withdraw_funds(current_user, request)

# ==========================================
# 3. INVESTOR ROUTER
# ==========================================
investor_router = APIRouter(prefix="/investor", tags=["Investor"])

@investor_router.get("/portfolio", response_model=List[schemas.PortfolioResponse])
def view_portfolio(
    current_user: models.User = Depends(dependencies.get_current_active_user),
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    return service.portfolio_repo.get_portfolio(current_user.id)

@investor_router.post("/orders/buy", response_model=schemas.OrderResponse)
def create_buy_order(
    order: schemas.OrderCreate,
    current_user: models.User = Depends(dependencies.get_current_active_user),
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    return service.execute_market_buy(current_user, order)

@investor_router.post("/orders/sell", response_model=schemas.OrderResponse)
def create_sell_order(
    order: schemas.OrderCreate,
    current_user: models.User = Depends(dependencies.get_current_active_user),
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    return service.execute_market_sell(current_user, order)

@investor_router.post("/orders/stop-loss", response_model=schemas.OrderResponse)
def create_stop_loss(
    order: schemas.OrderCreate,
    current_user: models.User = Depends(dependencies.get_current_active_user),
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    return service.create_stop_loss(current_user, order)

# ==========================================
# 4. AGENT ROUTER
# ==========================================
agent_router = APIRouter(prefix="/agent", tags=["Agent"])

@agent_router.post("/properties", response_model=schemas.PropertyResponse)
def list_property(
    prop: schemas.PropertyCreate,
    current_agent: models.User = Depends(dependencies.get_current_agent),
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    return service.list_property(current_agent.id, prop)

@agent_router.get("/properties/mine", response_model=List[schemas.PropertyResponse])
def view_my_listings(
    current_agent: models.User = Depends(dependencies.get_current_agent),
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    return service.prop_repo.get_all(agent_id=current_agent.id)

@agent_router.post("/appeals", response_model=schemas.ListingAppealResponse)
def submit_appeal(
    appeal: schemas.ListingAppealCreate,
    current_agent: models.User = Depends(dependencies.get_current_agent),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.admin_repo.create_appeal(appeal, current_agent.id)

@agent_router.post("/properties/{property_id}/accept", response_model=schemas.PropertyResponse)
def accept_proposal(
    property_id: str,
    current_agent: models.User = Depends(dependencies.get_current_agent),
    service: services.MarketService = Depends(dependencies.get_market_service)
):
    return service.accept_proposal(current_agent.id, property_id)

# ==========================================
# 5. ADMIN ROUTER
# ==========================================
admin_router = APIRouter(prefix="/admin", tags=["Admin"])

# --- Approvals & Appeals ---
@admin_router.get("/approvals/users", response_model=List[schemas.UserProfile])
def get_pending_users(
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.admin_repo.get_pending_users()

@admin_router.put("/approvals/users/{user_id}", response_model=schemas.UserProfile)
def approve_user(
    user_id: str,
    update: schemas.AdminUserUpdate,
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.toggle_user_status(user_id, "ACTIVATE" if update.status == UserStatus.ACTIVE else "SUSPEND")

@admin_router.get("/approvals/properties", response_model=List[schemas.PropertyResponse])
def get_pending_properties(
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.admin_repo.get_pending_properties()

@admin_router.put("/approvals/properties/{property_id}", response_model=schemas.PropertyResponse)
def approve_property(
    property_id: str,
    update: schemas.ListingApprovalUpdate,
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    # Direct approval/rejection logic
    return service.review_property(property_id, update.status, update.admin_response)

@admin_router.get("/appeals", response_model=List[schemas.ListingAppealResponse])
def view_appeals(
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.admin_repo.get_appeals()

@admin_router.put("/appeals/{appeal_id}", response_model=schemas.ListingAppealResponse)
def resolve_appeal(
    appeal_id: str,
    resolution: schemas.AppealResolve,
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    # Negotiation logic
    result = service.resolve_appeal(appeal_id, resolution)
    if not result:
        raise HTTPException(status_code=404, detail="Appeal not found")
    return result

# --- Management & Adjustments ---

@admin_router.get("/manage/users", response_model=List[schemas.UserProfile])
def manage_users(
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.get_all_users()

@admin_router.put("/manage/users/{user_id}")
def update_user_status(
    user_id: str,
    action: str, # ?action=SUSPEND or ?action=ACTIVATE
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.toggle_user_status(user_id, action)

@admin_router.get("/manage/properties", response_model=List[schemas.PropertyResponse])
def manage_properties(
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.get_all_properties()

@admin_router.put("/manage/properties/{prop_id}/status")
def update_property_status(
    prop_id: str,
    action: str, # ?action=DELIST or ?action=REACTIVATE
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.toggle_property_status(prop_id, action)

@admin_router.post("/properties/{property_id}/adjustment")
def adjust_property(
    property_id: str,
    adj: schemas.PropertyAdjustment,
    type: str, # ?type=RENT or ?type=DAMAGE
    current_admin: models.User = Depends(dependencies.get_current_admin),
    service: services.AdminService = Depends(dependencies.get_admin_service)
):
    return service.adjust_property_valuation(property_id, adj, type)

# We removed the direct "Users suspend" routes as they are now covered by /manage/users