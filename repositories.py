from typing import List, Optional, Type, TypeVar
from uuid import UUID
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
import models, schemas

# Generic Type for Models
T = TypeVar("T")

class BaseRepository:
    """Base class containing common CRUD logic."""
    def __init__(self, db: Session):
        self.db = db

    def save(self, obj: T) -> T:
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return obj

    def delete(self, obj: T) -> None:
        self.db.delete(obj)
        self.db.commit()

class UserRepository(BaseRepository):
    def get_by_email(self, email: str) -> Optional[models.User]:
        return self.db.query(models.User).filter(models.User.email == email).first()

    def get_by_id(self, user_id: str) -> Optional[models.User]:
        return self.db.query(models.User).filter(models.User.id == user_id).first()

    def create_user(self, user: schemas.UserCreate, hashed_password: str, hashed_pin: str) -> models.User:
        db_user = models.User(
            email=user.email,
            password_hash=hashed_password,
            transaction_pin_hash=hashed_pin,
            full_name=user.full_name,
            role=user.role,
            status=models.UserStatus.PENDING 
        )
        return self.save(db_user)

    def update_wallet_balance(self, user_id: str, amount: float) -> models.User:
        user = self.get_by_id(user_id)
        # Atomic update
        user.wallet_balance = models.User.wallet_balance + amount 
        self.db.commit()
        self.db.refresh(user)
        return user

    def update_status(self, user_id: str, status: models.UserStatus) -> Optional[models.User]:
        user = self.get_by_id(user_id)
        if user:
            user.status = status
            self.db.commit()
            self.db.refresh(user)
        return user


class PropertyRepository(BaseRepository):
    def create_property(self, property_data: schemas.PropertyCreate, agent_id: str) -> models.Property:
        db_property = models.Property(
            **property_data.model_dump(),
            agent_id=agent_id,
            status=models.PropertyStatus.PENDING
        )
        return self.save(db_property)

    def get_property(self, property_id: str) -> Optional[models.Property]:
        return self.db.query(models.Property)\
            .options(joinedload(models.Property.agent))\
            .filter(models.Property.id == property_id).first()

    def get_all(self, 
                status: Optional[models.PropertyStatus] = None, 
                agent_id: Optional[str] = None, 
                skip: int = 0, 
                limit: int = 100) -> List[models.Property]:
        
        query = self.db.query(models.Property).options(joinedload(models.Property.agent))
        
        if status:
            query = query.filter(models.Property.status == status)
        if agent_id:
            query = query.filter(models.Property.agent_id == agent_id)
            
        return query.order_by(desc(models.Property.created_at)).offset(skip).limit(limit).all()

    def update_shares_available(self, property_id: str, shares_delta: int):
        """Atomically update available shares"""
        prop = self.get_property(property_id)
        if prop:
            prop.available_shares = models.Property.available_shares + shares_delta
            self.db.commit()

    def update_listing(self, property_id: str, updates: dict) -> models.Property:
        prop = self.get_property(property_id)
        for key, value in updates.items():
            if hasattr(prop, key) and value is not None:
                setattr(prop, key, value)
        self.db.commit()
        self.db.refresh(prop)
        return prop


class PortfolioRepository(BaseRepository):
# FIND class PortfolioRepository: and update these methods:

    def get_portfolio(self, user_id: str) -> List[models.UserPortfolio]:
        return self.db.query(models.UserPortfolio)\
            .options(joinedload(models.UserPortfolio.asset).joinedload(models.Property.agent))\
            .filter(models.UserPortfolio.user_id == user_id).all()

    def get_holding(self, user_id: str, property_id: str) -> Optional[models.UserPortfolio]:
        return self.db.query(models.UserPortfolio)\
            .options(joinedload(models.UserPortfolio.asset))\
            .filter(models.UserPortfolio.user_id == user_id, 
                    models.UserPortfolio.property_id == property_id).first()
    def upsert_holding(self, user_id: str, property_id: str, quantity: int, price: float, force_set_quantity: bool = False):
        """
        Handles buying logic or Admin reserve overrides.
        """
        holding = self.get_holding(user_id, property_id)
        
        if holding:
            if force_set_quantity:
                # Negotiation logic: Admin reset the reserve shares
                holding.share_count = quantity
                # We update the price to reflect new valuation basis if needed, 
                # or keep old avg. Usually, reserve shares have 0 cost or base cost.
                holding.average_buy_price = price 
            else:
                # Standard Buy logic
                total_cost = (float(holding.share_count) * float(holding.average_buy_price)) + (quantity * price)
                new_total_shares = holding.share_count + quantity
                holding.average_buy_price = total_cost / new_total_shares if new_total_shares > 0 else 0
                holding.share_count = new_total_shares
        else:
            holding = models.UserPortfolio(
                user_id=user_id,
                property_id=property_id,
                share_count=quantity,
                average_buy_price=price
            )
            self.db.add(holding)
        
        self.db.commit()
        return holding

    def reduce_holding(self, user_id: str, property_id: str, quantity: int):
        holding = self.get_holding(user_id, property_id)
        if holding:
            holding.share_count = holding.share_count - quantity
            if holding.share_count <= 0:
                 # Clean up empty rows if desired, or keep with 0
                 # self.db.delete(holding) 
                 pass
            self.db.commit()


class OrderRepository(BaseRepository):
    def create_order(self, order_data: schemas.OrderCreate, user_id: str) -> models.Order:
        order = models.Order(
            **order_data.model_dump(exclude={'transaction_pin'}), 
            user_id=user_id,
            status=models.OrderStatus.OPEN
        )
        return self.save(order)

    def close_order(self, order_id: str, status: models.OrderStatus = models.OrderStatus.FILLED):
        order = self.db.query(models.Order).filter(models.Order.id == order_id).first()
        if order:
            order.status = status
            self.db.commit()


class TransactionRepository(BaseRepository):
    def log_transaction(self, 
                       user_id: str, 
                       amount: float, 
                       tx_type: models.TransactionType, 
                       description: str,
                       reference_id: Optional[str] = None) -> models.Transaction:
        tx = models.Transaction(
            user_id=user_id,
            amount=amount,
            type=tx_type,
            description=description,
            reference_id=str(reference_id) if reference_id else None
        )
        return self.save(tx)

    def get_user_transactions(self, user_id: str) -> List[models.Transaction]:
        return self.db.query(models.Transaction)\
            .filter(models.Transaction.user_id == user_id)\
            .order_by(desc(models.Transaction.created_at)).all()

    def create_withdrawal_req(self, req: schemas.WithdrawFunds, user_id: str) -> models.WithdrawalRequest:
        db_req = models.WithdrawalRequest(
            user_id=user_id,
            amount=req.amount,
            bank_details=req.bank_details,
            status=models.RequestStatus.PENDING
        )
        return self.save(db_req)


class AdminRepository(BaseRepository):
    # --- USERS ---
    def get_pending_users(self) -> List[models.User]:
        return self.db.query(models.User).filter(models.User.status == models.UserStatus.PENDING).all()
        
    def get_all_users(self) -> List[models.User]:
        return self.db.query(models.User).order_by(desc(models.User.created_at)).all()

    # --- PROPERTIES ---
    def get_pending_properties(self) -> List[models.Property]:
        return self.db.query(models.Property)\
            .filter(models.Property.status == models.PropertyStatus.PENDING)\
            .options(joinedload(models.Property.agent))\
            .all()

    # --- APPEALS ---
    def create_appeal(self, appeal: schemas.ListingAppealCreate, agent_id: str) -> models.ListingAppeal:
        # Create Appeal
        db_appeal = models.ListingAppeal(
            **appeal.model_dump(),
            agent_id=agent_id,
            status=models.RequestStatus.PENDING
        )
        saved_appeal = self.save(db_appeal)
        # Eager load agent for the response schema validation
        self.db.refresh(saved_appeal, attribute_names=["agent"])
        return saved_appeal
        
    def get_appeals(self, property_id: Optional[str] = None) -> List[models.ListingAppeal]:
        query = self.db.query(models.ListingAppeal)\
            .options(
                joinedload(models.ListingAppeal.property).joinedload(models.Property.agent),
                joinedload(models.ListingAppeal.agent)
            )
        if property_id:
            query = query.filter(models.ListingAppeal.property_id == property_id)
        return query.order_by(desc(models.ListingAppeal.created_at)).all()

    def get_appeal_by_id(self, appeal_id: str) -> Optional[models.ListingAppeal]:
        return self.db.query(models.ListingAppeal)\
            .options(joinedload(models.ListingAppeal.property), joinedload(models.ListingAppeal.agent))\
            .filter(models.ListingAppeal.id == appeal_id).first()

    def resolve_appeal(self, appeal_id: str, status: models.RequestStatus, response: str):
        # Basic status update (logic for negotation is in Service layer)
        appeal = self.get_appeal_by_id(appeal_id)
        if appeal:
            appeal.status = status
            appeal.admin_response = response
            self.db.commit()
            self.db.refresh(appeal)
        return appeal

    # --- TICKETS ---
    def create_ticket(self, ticket: schemas.TicketCreate, user_id: str) -> models.SupportTicket:
        db_ticket = models.SupportTicket(
            **ticket.model_dump(),
            user_id=user_id
        )
        return self.save(db_ticket)