from datetime import datetime, timedelta
from typing import Optional, List
from decimal import Decimal
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import HTTPException, status

import models, schemas, repositories
from config import settings

# --- AUTH CONFIGURATION ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class AuthService:
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        return pwd_context.verify(plain_password, hashed_password)

    def get_password_hash(self, password: str) -> str:
        return pwd_context.hash(password)

    def create_access_token(self, data: dict, expires_delta: Optional[timedelta] = None) -> str:
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
        return encoded_jwt

    def verify_pin(self, user: models.User, pin: str) -> bool:
        """Verifies the 4-6 digit transaction PIN."""
        if not pwd_context.verify(pin, user.transaction_pin_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Transaction PIN"
            )
        return True


class FinancialService:
    def __init__(self, 
                 user_repo: repositories.UserRepository, 
                 tx_repo: repositories.TransactionRepository,
                 auth_service: AuthService):
        self.user_repo = user_repo
        self.tx_repo = tx_repo
        self.auth = auth_service

    def add_funds(self, user_id: str, amount: Decimal) -> models.User:
        self.user_repo.update_wallet_balance(user_id, float(amount))
        self.tx_repo.log_transaction(
            user_id=user_id,
            amount=float(amount),
            tx_type=models.TransactionType.DEPOSIT,
            description="Wallet Deposit"
        )
        return self.user_repo.get_by_id(user_id)

    def withdraw_funds(self, user: models.User, request: schemas.WithdrawFunds) -> models.WithdrawalRequest:
        self.auth.verify_pin(user, request.transaction_pin)
        
        if user.wallet_balance < request.amount:
            raise HTTPException(status_code=400, detail="Insufficient funds")

        # Deduct immediately to lock funds
        self.user_repo.update_wallet_balance(user.id, float(-request.amount))
        
        self.tx_repo.log_transaction(
            user_id=user.id,
            amount=float(-request.amount),
            tx_type=models.TransactionType.WITHDRAWAL,
            description="Withdrawal Request Locked Funds"
        )
        
        return self.tx_repo.create_withdrawal_req(request, user.id)

    def process_listing_payout(self, prop: models.Property):
        """
        Pays the agent for the shares released to the public market.
        Logic: Payout = Available Shares * Price Per Share
        This represents the 'Market' underwriting the IPO.
        """
        if prop.is_paid_out:
            return # Already paid
            
        payout_amount = Decimal(prop.available_shares) * prop.price_per_share
        
        if payout_amount > 0:
            # 1. Update Agent Wallet
            self.user_repo.update_wallet_balance(prop.agent_id, float(payout_amount))
            
            # 2. Log Transaction
            self.tx_repo.log_transaction(
                user_id=prop.agent_id,
                amount=float(payout_amount),
                tx_type=models.TransactionType.DEPOSIT,
                description=f"Listing Payout: {prop.available_shares} shares of {prop.title}",
                reference_id=prop.id
            )
            
        # 3. Mark as paid
        prop.is_paid_out = True
        self.user_repo.db.commit()


class UserService:
    def __init__(self, 
                 user_repo: repositories.UserRepository, 
                 auth_service: AuthService,
                 admin_repo: repositories.AdminRepository = None): # Optional dependency for tickets
        self.repo = user_repo
        self.auth = auth_service
        self.admin_repo = admin_repo

    def register_user(self, user_data: schemas.UserCreate) -> models.User:
        if self.repo.get_by_email(user_data.email):
            raise HTTPException(status_code=400, detail="Email already registered")
        
        hashed_pw = self.auth.get_password_hash(user_data.password)
        hashed_pin = self.auth.get_password_hash(user_data.transaction_pin)
        
        return self.repo.create_user(user_data, hashed_pw, hashed_pin)

    def authenticate_user(self, login_data: schemas.UserLogin) -> models.User:
        user = self.repo.get_by_email(login_data.email)
        if not user or not self.auth.verify_password(login_data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        if user.status == models.UserStatus.BANNED:
            raise HTTPException(status_code=403, detail="Account is BANNED. Please contact support.")
            
        return user
        
    def suspend_user(self, user_id: str):
        return self.repo.update_status(user_id, models.UserStatus.BANNED)

    def submit_suspension_appeal(self, user: models.User, message: str):
        # Using AdminRepo to create a ticket
        if not self.admin_repo:
             # Just in case dependency wasn't injected, though in dependencies.py it should be
             raise HTTPException(status_code=500, detail="Service configuration error")
             
        return self.admin_repo.create_ticket(
            schemas.TicketCreate(subject="Suspension Appeal", message=message),
            user.id
        )


class MarketService:
    def __init__(self, 
                 prop_repo: repositories.PropertyRepository, 
                 order_repo: repositories.OrderRepository,
                 portfolio_repo: repositories.PortfolioRepository,
                 user_repo: repositories.UserRepository,
                 tx_repo: repositories.TransactionRepository,
                 auth_service: AuthService,
                 financial_service: FinancialService):
        self.prop_repo = prop_repo
        self.order_repo = order_repo
        self.portfolio_repo = portfolio_repo
        self.user_repo = user_repo
        self.tx_repo = tx_repo
        self.auth = auth_service
        self.finance = financial_service

    def list_property(self, agent_id: str, prop_data: schemas.PropertyCreate) -> models.Property:
        agent = self.user_repo.get_by_id(agent_id)
        if agent.role != models.UserRole.AGENT:
            raise HTTPException(status_code=403, detail="Only agents can list properties")
            
        new_property = self.prop_repo.create_property(prop_data, agent_id)
        
        # AUTO-ASSIGN RETAINED SHARES TO AGENT
        retained_shares = prop_data.total_shares - prop_data.available_shares
        if retained_shares > 0:
            self.portfolio_repo.upsert_holding(
                user_id=agent_id, 
                property_id=new_property.id, 
                quantity=retained_shares, 
                price=float(prop_data.price_per_share)
            )
            
        return new_property

    def accept_proposal(self, agent_id: str, property_id: str):
        """Agent accepts Admin's negotiated terms"""
        prop = self.prop_repo.get_property(property_id)
        
        if not prop:
             raise HTTPException(status_code=404, detail="Property not found")
        if prop.agent_id != agent_id:
             raise HTTPException(status_code=403, detail="Not your property")
        if prop.status != models.PropertyStatus.CONSIDERATION:
             raise HTTPException(status_code=400, detail="Property is not under consideration")
             
        # Flip to Approved
        prop.status = models.PropertyStatus.APPROVED
        self.prop_repo.save(prop)
        
        # Trigger Payout
        self.finance.process_listing_payout(prop)
        
        return prop

    def execute_market_buy(self, user: models.User, order_data: schemas.OrderCreate) -> models.Order:
        self.auth.verify_pin(user, order_data.transaction_pin)

        prop = self.prop_repo.get_property(str(order_data.property_id))
        if not prop:
            raise HTTPException(status_code=404, detail="Property not found")
        if prop.status != models.PropertyStatus.APPROVED:
            raise HTTPException(status_code=400, detail="Property not available for trading")
        if prop.available_shares < order_data.quantity:
            raise HTTPException(status_code=400, detail=f"Not enough shares available. Only {prop.available_shares} left.")

        total_cost = Decimal(order_data.quantity) * prop.price_per_share
        if user.wallet_balance < total_cost:
            raise HTTPException(status_code=400, detail="Insufficient wallet balance")

        # Deduct Money
        self.user_repo.update_wallet_balance(user.id, float(-total_cost))
        
        # Add Shares
        self.portfolio_repo.upsert_holding(user.id, prop.id, order_data.quantity, float(prop.price_per_share))
        
        # Remove from Market
        self.prop_repo.update_shares_available(prop.id, -order_data.quantity)
        
        # Log
        self.tx_repo.log_transaction(
            user_id=user.id,
            amount=float(-total_cost),
            tx_type=models.TransactionType.BUY,
            description=f"Bought {order_data.quantity} shares of {prop.title}",
            reference_id=prop.id
        )

        order = self.order_repo.create_order(order_data, user.id)
        self.order_repo.close_order(order.id, models.OrderStatus.FILLED)
        return order

    def execute_market_sell(self, user: models.User, order_data: schemas.OrderCreate) -> models.Order:
        """
        Executes SELL back to system.
        Returns shares to public pool.
        Calculates profit/loss automatically via wallet update.
        """
        self.auth.verify_pin(user, order_data.transaction_pin)

        portfolio = self.portfolio_repo.get_holding(user.id, str(order_data.property_id))
        if not portfolio or portfolio.share_count < order_data.quantity:
            raise HTTPException(status_code=400, detail="Insufficient shares to sell")

        prop = self.prop_repo.get_property(str(order_data.property_id))
        
        total_value = Decimal(order_data.quantity) * prop.price_per_share

        # 1. Reduce Portfolio
        self.portfolio_repo.reduce_holding(user.id, prop.id, order_data.quantity)
        
        # 2. Add Cash
        self.user_repo.update_wallet_balance(user.id, float(total_value))
        
        # 3. Return Shares to Pool
        self.prop_repo.update_shares_available(prop.id, order_data.quantity)
        
        # 4. Log
        self.tx_repo.log_transaction(
            user_id=user.id,
            amount=float(total_value),
            tx_type=models.TransactionType.SELL,
            description=f"Sold {order_data.quantity} shares of {prop.title}",
            reference_id=prop.id
        )

        order = self.order_repo.create_order(order_data, user.id)
        self.order_repo.close_order(order.id, models.OrderStatus.FILLED)
        return order
        
    def create_stop_loss(self, user: models.User, order_data: schemas.OrderCreate) -> models.Order:
        self.auth.verify_pin(user, order_data.transaction_pin)
        portfolio = self.portfolio_repo.get_holding(user.id, str(order_data.property_id))
        if not portfolio or portfolio.share_count < order_data.quantity:
            raise HTTPException(status_code=400, detail="Insufficient shares for Stop Loss")
        return self.order_repo.create_order(order_data, user.id)


class AdminService:
    def __init__(self, 
                 admin_repo: repositories.AdminRepository, 
                 prop_repo: repositories.PropertyRepository,
                 user_repo: repositories.UserRepository,
                 financial_service: FinancialService,
                 portfolio_repo: repositories.PortfolioRepository): # Added portfolio repo for negotiation logic
        self.admin_repo = admin_repo
        self.prop_repo = prop_repo
        self.user_repo = user_repo
        self.finance = financial_service
        self.portfolio_repo = portfolio_repo

    # --- LISTING APPROVALS ---
    def review_property(self, property_id: str, status: models.PropertyStatus, response: str = None):
        """Direct Approval/Rejection"""
        prop = self.prop_repo.update_listing(property_id, {"status": status})
        
        if status == models.PropertyStatus.APPROVED:
            self.finance.process_listing_payout(prop)
            
        return prop

    def resolve_appeal(self, appeal_id: str, resolution_data: schemas.AppealResolve):
        """
        Handles Negotiation logic.
        1. Updates Property details (Price/Shares) if Admin changes them.
        2. Recalculates Agent's Reserve Shares.
        3. Sets Status (APPROVED -> Payout / CONSIDERATION -> Wait).
        """
        appeal = self.admin_repo.get_appeal_by_id(appeal_id)
        if not appeal:
             raise HTTPException(status_code=404, detail="Appeal not found")
             
        prop = self.prop_repo.get_property(appeal.property_id)
        
        # 1. Apply Admin Proposal
        if resolution_data.new_price_per_share:
            prop.price_per_share = resolution_data.new_price_per_share
            # Auto-update Valuation
            prop.total_valuation = prop.total_shares * prop.price_per_share
            
        if resolution_data.new_available_shares is not None:
            if resolution_data.new_available_shares > prop.total_shares:
                 raise HTTPException(status_code=400, detail="Available shares cannot exceed Total shares")
            prop.available_shares = resolution_data.new_available_shares

        # 2. Update Agent's Reserve (Total - Available)
        new_reserve = prop.total_shares - prop.available_shares
        if new_reserve >= 0:
            self.portfolio_repo.upsert_holding(
                user_id=prop.agent_id,
                property_id=prop.id,
                quantity=new_reserve,
                price=float(prop.price_per_share),
                force_set_quantity=True # Overwrite existing reserve
            )

        # 3. Set Status Logic
        if resolution_data.status == models.RequestStatus.APPROVED:
            # If Admin changed terms, go to CONSIDERATION
            if resolution_data.new_price_per_share or resolution_data.new_available_shares is not None:
                prop.status = models.PropertyStatus.CONSIDERATION
                appeal.admin_response = "Proposal Sent: " + resolution_data.admin_response
            else:
                # Direct Approval
                prop.status = models.PropertyStatus.APPROVED
                appeal.admin_response = resolution_data.admin_response
                # Trigger Payout immediately
                self.finance.process_listing_payout(prop)
                
            appeal.status = models.RequestStatus.APPROVED
            
        elif resolution_data.status == models.RequestStatus.REJECTED:
             prop.status = models.PropertyStatus.REJECTED
             appeal.status = models.RequestStatus.REJECTED
             appeal.admin_response = resolution_data.admin_response

        self.prop_repo.save(prop)
        self.admin_repo.save(appeal)
        return appeal

    # --- VALUATION UPDATES ---
    def adjust_property_valuation(self, property_id: str, adj: schemas.PropertyAdjustment, type: str):
        prop = self.prop_repo.get_property(property_id)
        if not prop:
             raise HTTPException(status_code=404, detail="Property not found")

        if type == "RENT":
            prop.accumulated_rent = (prop.accumulated_rent or 0) + adj.amount
            prop.total_valuation += adj.amount
        elif type == "DAMAGE":
            prop.total_damages = (prop.total_damages or 0) + adj.amount
            prop.total_valuation -= adj.amount
        
        # Recalculate Share Price
        if prop.total_shares > 0:
            prop.price_per_share = prop.total_valuation / prop.total_shares
            
        self.prop_repo.save(prop)
        return prop

    # --- USER & PROP MANAGEMENT ---
    def get_all_users(self) -> List[models.User]:
        return self.user_repo.db.query(models.User).order_by(models.User.created_at.desc()).all()

    def toggle_user_status(self, user_id: str, action: str):
        status_map = {
            "ACTIVATE": models.UserStatus.ACTIVE,
            "SUSPEND": models.UserStatus.BANNED
        }
        if action not in status_map:
            raise HTTPException(status_code=400, detail="Invalid action")
        return self.user_repo.update_status(user_id, status_map[action])

    def get_all_properties(self) -> List[models.Property]:
        return self.prop_repo.get_all()

    def toggle_property_status(self, prop_id: str, action: str):
        prop = self.prop_repo.get_property(prop_id)
        if not prop:
            raise HTTPException(status_code=404, detail="Property not found")
        if action == "DELIST":
            prop.status = models.PropertyStatus.DELISTED
        elif action == "REACTIVATE":
            prop.status = models.PropertyStatus.APPROVED
        self.prop_repo.save(prop)
        return prop