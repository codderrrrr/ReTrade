# ReTrade | Real Estate Fractional Trading Platform

**ReTrade** is a high-performance mobile application designed for real-estate-focused stock trading. It enables users to engage in seamless buy/sell operations for fractional property assets, bridging the gap between traditional real estate and modern equity markets.

---

## Core Features
- **Fractional Asset Trading:** Buy and sell "shares" of real estate properties.
- **Real-Time Portfolio Tracking:** Dynamic updates on asset valuation and user holdings.
- **Secure Transaction Layer:** Robust handling of financial operations with ACID compliance.
- **User-Centric UI:** A clean, minimal interface built for high-end mobile experiences.

---

## Software Engineering Excellence
The core strength of ReTrade lies in its architectural integrity. The codebase was developed with a "Maintenance-First" mindset.

### SOLID Principles Applied
- **Single Responsibility (SRP):** Business logic for trade execution is strictly decoupled from the UI rendering and database ORM layers.
- **Open/Closed (OCP):** Trading strategies (Market vs. Limit orders) are implemented as pluggable modules, allowing for new order types without modifying core execution logic.
- **Liskov Substitution (LSP):** Different asset classes (Residential, Commercial, Industrial) inherit from a base Asset class and can be used interchangeably by the trading engine.
- **Interface Segregation (ISP):** Clients (User, Admin, Auditor) interact only with the specific API endpoints relevant to their roles.
- **Dependency Inversion (DIP):** High-level trading controllers depend on abstractions rather than specific database implementations, facilitating easy migration between PostgreSQL and other storage solutions.

### Design Patterns
- **Repository Pattern:** Abstracted data access logic using SQLAlchemy to ensure the business layer remains agnostic of the database schema.
- **Factory Pattern:** Used to dynamically instantiate order types based on user input.
- **Singleton Pattern:** Managed global state configurations and database connection pools to optimize resource usage.

---

## Tech Stack
- **Frontend:** React Native, JavaScript (ES6+)
- **Backend:** Python, Flask/FastAPI
- **Database:** PostgreSQL, SQLAlchemy (ORM)
- **Design:** Figma (Glassmorphism & Minimalist UI)

---

## Data Flow (Level 1 DFD)
1. **User Request:** User initiates a 'Buy' order via the React Native Frontend.
2. **Validation:** Backend validates user balance and asset availability.
3. **Execution:** The `TradeEngine` (Factory Pattern) creates a Transaction object.
4. **Persistence:** SQLAlchemy Repository updates the PostgreSQL ledger within an atomic transaction.
5. **Response:** Real-time feedback sent back to the mobile dashboard.

---

## Installation & Setup

### 1. Backend Setup
```bash
# Clone the repository
git clone [https://github.com/codderrrrr/retrade.git](https://github.com/codderrrrr/retrade.git)
cd retrade/backend

# Initialize environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Run Server
python app.py
