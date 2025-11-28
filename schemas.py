from __future__ import annotations
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from models import (
    UserRole, UserStatus, PropertyStatus, OrderType, OrderStatus, 
    TransactionType, RequestStatus, PropertyType
)

# ==========================================
# 1. SHARED / BASE SCHEMAS
# ==========================================

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[UserRole] = None

class PinAuthPayload(BaseModel):
    """Base schema for any action requiring PIN"""
    transaction_pin: str = Field(..., min_length=4, max_length=6, description="4-6 digit numeric pin")

# ==========================================
# 2. USER SCHEMAS
# ==========================================

class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    transaction_pin: str = Field(..., min_length=4, max_length=6)
    role: UserRole = UserRole.INVESTOR 

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserPublic(BaseModel):
    """Safe view of a user"""
    id: UUID
    full_name: str
    role: UserRole
    model_config = ConfigDict(from_attributes=True)

class UserProfile(UserPublic):
    """Private/Admin view"""
    email: EmailStr
    status: UserStatus
    wallet_balance: Decimal
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class SuspensionAppeal(BaseModel):
    message: str

# ==========================================
# 3. PROPERTY SCHEMAS
# ==========================================

class PropertyBase(BaseModel):
    title: str
    description: Optional[str] = None
    address: str
    
    # New Fields
    property_type: PropertyType = PropertyType.HOUSE
    bedrooms: Optional[int] = 0
    bathrooms: Optional[int] = 0
    
    total_valuation: Decimal = Field(..., gt=0)
    total_shares: int = Field(..., gt=0)
    price_per_share: Decimal = Field(..., gt=0)
    available_shares: int = Field(..., ge=0)

class PropertyCreate(PropertyBase):
    """Agent listing creation"""
    pass 

class PropertyUpdate(BaseModel):
    """Admin or Agent update"""
    title: Optional[str] = None
    description: Optional[str] = None
    price_per_share: Optional[Decimal] = None
    available_shares: Optional[int] = None

class PropertyResponse(PropertyBase):
    id: UUID
    agent_id: UUID
    agent: UserPublic
    status: PropertyStatus
    
    # Financial Tracking (Visible to Admin/Agent, or public transparency)
    accumulated_rent: Decimal
    total_damages: Decimal
    
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PropertyAdjustment(BaseModel):
    """For Rent or Damage updates"""
    amount: Decimal = Field(..., gt=0)
    description: str

# ==========================================
# 4. PORTFOLIO & ORDERS SCHEMAS
# ==========================================

class OrderCreate(PinAuthPayload):
    property_id: UUID
    type: OrderType
    quantity: int = Field(..., gt=0)
    target_price: Optional[Decimal] = None 

class OrderResponse(BaseModel):
    id: UUID
    type: OrderType
    quantity: int
    target_price: Optional[Decimal]
    status: OrderStatus
    created_at: datetime
    property: PropertyResponse 

    model_config = ConfigDict(from_attributes=True)

# FIND class PortfolioResponse(BaseModel): and REPLACE it:

class PortfolioResponse(BaseModel):
    id: UUID
    share_count: int
    average_buy_price: Decimal
    
    current_market_price: Decimal
    total_value: Decimal
    unrealized_profit: Decimal
    
    asset: PropertyResponse # <--- Matches models.py relationship name

    model_config = ConfigDict(from_attributes=True)

# ==========================================
# 5. FINANCIAL / TRANSACTIONS SCHEMAS
# ==========================================

class AddFunds(BaseModel):
    amount: Decimal = Field(..., gt=0)
    description: Optional[str] = "Wallet Deposit"

class WithdrawFunds(PinAuthPayload):
    amount: Decimal = Field(..., gt=0)
    bank_details: str

class TransactionResponse(BaseModel):
    id: UUID
    type: TransactionType
    amount: Decimal
    description: Optional[str]
    reference_id: Optional[UUID]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class WithdrawalRequestResponse(BaseModel):
    id: UUID
    amount: Decimal
    status: RequestStatus
    admin_note: Optional[str]
    created_at: datetime
    user: UserPublic
    model_config = ConfigDict(from_attributes=True)

# ==========================================
# 6. ADMIN & AGENT WORKFLOW SCHEMAS
# ==========================================

class ListingAppealCreate(BaseModel):
    property_id: UUID
    message: str

class AppealResolve(BaseModel):
    status: RequestStatus # APPROVED or REJECTED
    admin_response: str
    
    # Optional: Admin negotiation proposal
    new_price_per_share: Optional[Decimal] = None
    new_available_shares: Optional[int] = None

class ListingAppealResponse(BaseModel):
    id: UUID
    message: str
    status: RequestStatus
    admin_response: Optional[str]
    created_at: datetime
    property: PropertyResponse 
    agent: UserPublic 

    model_config = ConfigDict(from_attributes=True)

class ListingApprovalUpdate(BaseModel):
    status: PropertyStatus 
    admin_response: Optional[str] = None 

class AdminUserUpdate(BaseModel):
    status: UserStatus

# ==========================================
# 7. SUPPORT SCHEMAS
# ==========================================

class TicketCreate(BaseModel):
    subject: str
    message: str

class TicketResponse(BaseModel):
    id: UUID
    subject: str
    message: str
    is_resolved: bool
    admin_reply: Optional[str]
    created_at: datetime
    user: UserPublic
    model_config = ConfigDict(from_attributes=True)

class NotificationResponse(BaseModel):
    id: UUID
    title: str
    message: str
    is_read: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)