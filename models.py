import uuid
import enum
import builtins # <--- REQUIRED
from datetime import datetime
from decimal import Decimal
from sqlalchemy import Column, String, Integer, DECIMAL, Boolean, DateTime, ForeignKey, Text, Enum as SaEnum
from sqlalchemy.orm import relationship, declarative_base
from database import Base

# --- ENUMS ---
class UserRole(str, enum.Enum):
    INVESTOR = "INVESTOR"
    AGENT = "AGENT"
    ADMIN = "ADMIN"

class UserStatus(str, enum.Enum):
    PENDING = "PENDING"
    ACTIVE = "ACTIVE"
    REJECTED = "REJECTED"
    BANNED = "BANNED"
    DELETED = "DELETED"

class PropertyStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    SOLD_OUT = "SOLD_OUT"
    DELISTED = "DELISTED"
    CONSIDERATION = "CONSIDERATION"

class PropertyType(str, enum.Enum):
    HOUSE = "HOUSE"
    APARTMENT = "APARTMENT"
    COMMERCIAL = "COMMERCIAL"
    LAND = "LAND"

class OrderType(str, enum.Enum):
    MARKET_BUY = "MARKET_BUY"
    MARKET_SELL = "MARKET_SELL"
    STOP_LOSS = "STOP_LOSS"

class OrderStatus(str, enum.Enum):
    OPEN = "OPEN"
    FILLED = "FILLED"
    CANCELLED = "CANCELLED"

class TransactionType(str, enum.Enum):
    DEPOSIT = "DEPOSIT"
    WITHDRAWAL = "WITHDRAWAL"
    BUY = "BUY"
    SELL = "SELL"
    REFUND = "REFUND"
    PROFIT_DISTRIBUTION = "PROFIT_DISTRIBUTION"

class RequestStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"

# --- MODELS ---

class User(Base):
    __tablename__ = "users"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    transaction_pin_hash = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(SaEnum(UserRole), nullable=False)
    status = Column(SaEnum(UserStatus), default=UserStatus.PENDING)
    wallet_balance = Column(DECIMAL(15, 2), default=0.00)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    listings = relationship("Property", back_populates="agent", foreign_keys="Property.agent_id")
    portfolio = relationship("UserPortfolio", back_populates="user")
    orders = relationship("Order", back_populates="user")
    transactions = relationship("Transaction", back_populates="user")
    withdrawal_requests = relationship("WithdrawalRequest", back_populates="user")
    support_tickets = relationship("SupportTicket", back_populates="user")
    notifications = relationship("Notification", back_populates="user")

class Property(Base):
    __tablename__ = "properties"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    address = Column(Text, nullable=False)
    property_type = Column(SaEnum(PropertyType), default=PropertyType.HOUSE)
    bedrooms = Column(Integer, nullable=True)
    bathrooms = Column(Integer, nullable=True)
    total_valuation = Column(DECIMAL(15, 2), nullable=False)
    total_shares = Column(Integer, nullable=False)
    price_per_share = Column(DECIMAL(15, 2), nullable=False)
    available_shares = Column(Integer, nullable=False)
    accumulated_rent = Column(DECIMAL(15, 2), default=0.00)
    total_damages = Column(DECIMAL(15, 2), default=0.00)
    is_paid_out = Column(Boolean, default=False)
    status = Column(SaEnum(PropertyStatus), default=PropertyStatus.PENDING)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    agent = relationship("User", back_populates="listings")
    holders = relationship("UserPortfolio", back_populates="asset") # Back populates 'asset'
    orders = relationship("Order", back_populates="property")
    appeals = relationship("ListingAppeal", back_populates="property")

class UserPortfolio(Base):
    __tablename__ = "user_portfolios"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    property_id = Column(String(36), ForeignKey("properties.id"), nullable=False)
    share_count = Column(Integer, nullable=False, default=0)
    average_buy_price = Column(DECIMAL(15, 2), nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="portfolio")
    asset = relationship("Property", back_populates="holders") # RENAMED TO asset

    # --- CALCULATED PROPERTIES (CRITICAL FOR FIX) ---
    @builtins.property 
    def current_market_price(self):
        # Uses self.asset, NOT self.property
        return self.asset.price_per_share if self.asset else Decimal(0)

    @builtins.property
    def total_value(self):
        return Decimal(self.share_count) * self.current_market_price

    @builtins.property
    def unrealized_profit(self):
        current_val = self.total_value
        cost_basis = Decimal(self.share_count) * self.average_buy_price
        return current_val - cost_basis

# ... (Order, Transaction, WithdrawalRequest, ListingAppeal, SupportTicket, Notification remain same)
class Order(Base):
    __tablename__ = "orders"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    property_id = Column(String(36), ForeignKey("properties.id"), nullable=False)
    type = Column(SaEnum(OrderType), nullable=False)
    quantity = Column(Integer, nullable=False)
    target_price = Column(DECIMAL(15, 2), nullable=True)
    status = Column(SaEnum(OrderStatus), default=OrderStatus.OPEN)
    created_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="orders")
    property = relationship("Property", back_populates="orders")

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    amount = Column(DECIMAL(15, 2), nullable=False)
    type = Column(SaEnum(TransactionType), nullable=False)
    description = Column(String(255), nullable=True)
    reference_id = Column(String(36), nullable=True) 
    created_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="transactions")

class WithdrawalRequest(Base):
    __tablename__ = "withdrawal_requests"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    amount = Column(DECIMAL(15, 2), nullable=False)
    bank_details = Column(Text, nullable=False)
    status = Column(SaEnum(RequestStatus), default=RequestStatus.PENDING)
    admin_note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user = relationship("User", back_populates="withdrawal_requests")

class ListingAppeal(Base):
    __tablename__ = "listing_appeals"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    property_id = Column(String(36), ForeignKey("properties.id"), nullable=False)
    agent_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(SaEnum(RequestStatus), default=RequestStatus.PENDING)
    admin_response = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    property = relationship("Property", back_populates="appeals")
    agent = relationship("User") 

class SupportTicket(Base):
    __tablename__ = "support_tickets"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    subject = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    is_resolved = Column(Boolean, default=False)
    admin_reply = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user = relationship("User", back_populates="support_tickets")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    title = Column(String(100), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="notifications")