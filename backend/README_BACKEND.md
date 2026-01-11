# Backend Documentation
## Data Processing and Database Interaction Layer

## Overview

Backend-i i këtij projekti përfshin shtresën e biznesit dhe shtresën e të dhënave të sistemit. Ai është i ndërtuar me FastAPI dhe përdor PostgreSQL si bazë të dhënash relacionale.

## Arkitektura e Backend

Backend-i përdor një arkitekturë me shumë shtresa (multi-layer architecture):

```
┌─────────────────────────────────────────┐
│         API Layer (Routes)              │
│  - auth.py, menu_items.py, orders.py   │
│  - Handles HTTP requests/responses     │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Service Layer (Business Logic)     │
│  - auth.py, menu_item.py, order.py     │
│  - Data processing, validation        │
│  - Aggregation, calculations          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│   Repository Layer (Data Access)       │
│  - user.py, menu_item.py, order.py    │
│  - Database queries (SQLAlchemy)      │
│  - CRUD operations                    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Database (PostgreSQL)              │
│  - Tables: users, orders, menu_items   │
│  - Relationships, indexes             │
└─────────────────────────────────────────┘
```

## Procesimi i të Dhënave

### 1. Agregimi i të Dhënave (Data Aggregation)

Backend-i kryen agregime komplekse për raportim:

**Raporte Ditore** (`backend/app/services/report.py`):
```python
# Agregim i porosive për një datë të caktuar
- COUNT(orders) për numërimin e porosive
- SUM(total_amount) për të ardhurat totale
- AVG(total_amount) për vlerën mesatare
```

**Raporte Mujore**:
```python
# Agregim i të dhënave ditore në nivel mujor
- Agregim i shumë ditëve në një muaj
- Breakdown ditor brenda muajit
- Trend analysis për periudha të shumta
```

**Implementimi në Database**:
- Përdorimi i SQL `GROUP BY` për agregim
- Funksione agreguese (`SUM`, `COUNT`, `AVG`)
- Date filtering për range queries

### 2. Procesimi i Porosive (Order Processing)

**Krijimi i Porosive** (`backend/app/services/order.py`):
1. **Validimi i Input-it**: Verifikimi i të dhënave me Pydantic schemas
2. **Validimi i Menu Items**: Kontrollimi që artikujt ekzistojnë dhe janë aktivë
3. **Llogaritja e Totalit**: Llogaritje server-side për siguri
4. **Ruajtja Atomike**: Transaction për të garantuar integritetin
5. **Krijimi i OrderItems**: Ruajtja e artikujve në porosi

**Ndryshimi i Statusit**:
- Tracking i historisë së ndryshimeve
- Validimi i tranzicioneve të lejuara
- Audit trail për çdo ndryshim

### 3. Filtra Komplekse (Complex Filtering)

**Menu Items Filtering** (`backend/app/repositories/menu_item.py`):
- Filtra sipas kategorisë
- Filtra sipas disponueshmërisë (`is_active`)
- Filtra sipas çmimit (min/max range)
- Soft delete filtering (vetëm artikujt aktivë)

**Order Filtering**:
- Filtra sipas statusit
- Filtra sipas datës (date range queries)
- Filtra sipas përdoruesit (guest_id ose user_id)

**Implementimi**: Dynamic query building me SQLAlchemy që ndërton SQL queries bazuar në parametrat e dhëna.

### 4. Menaxhimi i Marrëdhënieve (Relationship Management)

Sistemi menaxhon marrëdhënie komplekse midis tabelave:

- **Orders ↔ OrderItems**: One-to-Many relationship
- **Orders ↔ OrderStatusHistory**: One-to-Many me timestamp tracking
- **OrderItems ↔ MenuItems**: Many-to-One (referenca për çmimin historik)
- **Orders ↔ Users**: Many-to-One (optional, për guest orders)

**Eager Loading**: Përdorimi i `joinedload()` dhe `selectinload()` për të shmangur N+1 queries.

## Struktura e Kodit

### API Layer (`backend/app/api/`)

**auth.py**: Endpoints për autentifikim
- `POST /auth/login`: Login dhe marrja e JWT token
- `POST /auth/register`: Regjistrim i përdoruesit të ri
- `GET /auth/me`: Informacioni i përdoruesit aktual

**menu_items.py**: Endpoints për menaxhimin e menutë
- `GET /menu-items`: Lista e artikujve me filtra
- `POST /menu-items`: Krijim i artikullit të ri
- `PUT /menu-items/{id}`: Përditësim i artikullit
- `DELETE /menu-items/{id}`: Soft delete i artikullit

**orders.py**: Endpoints për menaxhimin e porosive
- `POST /orders`: Krijim i porosisë
- `GET /orders`: Lista e porosive (me pagination)
- `GET /orders/{id}`: Detajet e porosisë
- `PATCH /orders/{id}/status`: Ndryshimi i statusit

**reports.py**: Endpoints për raportim
- `GET /reports/daily`: Raport ditor
- `GET /reports/monthly`: Raport mujor

### Service Layer (`backend/app/services/`)

**order.py**: Logjika e biznesit për porositë
- `create_order()`: Procesimi i krijimit të porosisë
- `get_order()`: Marrja e porosisë me llogaritjen e totaleve
- `_compute_order_totals()`: Llogaritja e totaleve nga order items
- `get_today_orders()`: Filtra për porositë e ditës

**report.py**: Procesimi i raporteve
- `get_daily_report()`: Agregim i të dhënave për një ditë
- `get_monthly_report()`: Agregim i të dhënave për një muaj
- Date parsing dhe validation
- Agregim i shumë ditëve në një muaj

**menu_item.py**: Logjika e biznesit për menu items
- Validimi i të dhënave
- Menaxhimi i imazheve
- Soft delete logic

**auth.py**: Autentifikimi dhe autorizimi
- `authenticate_user()`: Verifikimi i kredencialeve
- `login()`: Krijimi i JWT token
- `register()`: Regjistrimi i përdoruesit të ri

### Repository Layer (`backend/app/repositories/`)

**order.py**: Queries për porositë
- `create_order()`: Insert i porosisë
- `get_order_by_id()`: Select me eager loading
- `get_orders_by_date_range()`: Filtra sipas datës
- `get_guest_orders()`: Filtra për guest orders

**menu_item.py**: Queries për menu items
- `list_menu_items()`: Select me filtra komplekse
- `get_menu_item_by_name()`: Lookup për validim
- Soft delete filtering

**report.py**: Queries për raportim
- `get_daily_report_range()`: Agregim SQL për raporte ditore
- `get_monthly_report_range()`: Agregim SQL për raporte mujore
- Përdorimi i `func.sum()`, `func.count()`, `func.avg()`

### Models (`backend/app/models/`)

**order.py**: Modeli i porosisë
- Relationship me OrderItems
- Relationship me OrderStatusHistory
- Fields: customer_name, status, total_amount, created_at

**menu_item.py**: Modeli i artikullit të menutë
- Fields: name, category, price, is_active, image_url

**user.py**: Modeli i përdoruesit
- Fields: username, password_hash, role

## Operacione të Procesimit të të Dhënave

### 1. Transaction Processing

**Order Creation**:
```python
# Pseudocode për procesimin e porosisë
1. Validimi i input-it (Pydantic)
2. Query për menu items (batch loading)
3. Llogaritja e totaleve (server-side)
4. Database transaction:
   - INSERT order
   - INSERT order_items (multiple)
   - INSERT order_status_history
5. Commit ose rollback
```

### 2. Data Aggregation

**Daily Reports**:
```sql
-- SQL query i krijuar nga SQLAlchemy
SELECT 
    DATE(created_at) as period,
    COUNT(*) as order_count,
    SUM(total_amount) as total_revenue,
    AVG(total_amount) as average_order_value
FROM orders
WHERE created_at BETWEEN :start_date AND :end_date
GROUP BY DATE(created_at)
```

**Monthly Reports**:
- Agregim i të dhënave ditore në nivel mujor
- Breakdown ditor brenda muajit
- Trend analysis për periudha të shumta

### 3. Complex Filtering

**Menu Items**:
- Dynamic query building bazuar në parametrat
- Multiple filter conditions (AND logic)
- Case-insensitive search
- Price range filtering

**Orders**:
- Date range queries (indexed për performance)
- Status filtering
- User/guest filtering

## Database Schema

### Tabelat Kryesore

1. **users**: Përdoruesit e sistemit
   - `id`, `username` (unique), `password_hash`, `role`

2. **menu_items**: Artikujt e menutë
   - `id`, `name` (unique, case-insensitive), `category`, `price`, `is_active`, `image_url`

3. **orders**: Porositë
   - `id`, `customer_name`, `status`, `total_amount`, `created_at`, `guest_id`

4. **order_items**: Artikujt në porosi
   - `id`, `order_id` (FK), `menu_item_id` (FK), `quantity`, `unit_price`

5. **order_status_history**: Historia e statusit
   - `id`, `order_id` (FK), `status`, `note`, `created_at`

### Indexes për Performance

- `users.username` (unique index)
- `menu_items.name` (unique, case-insensitive index)
- `orders.created_at` (index për date queries)
- Foreign key indexes (automatic)

## Migracionet e Database

Të gjitha ndryshimet e skemës menaxhohen përmes Alembic migrations:
- Location: `backend/alembic/versions/`
- Ekzekutimi: `alembic upgrade head`
- Rollback: `alembic downgrade -1`

## Siguria

### Password Hashing
- Përdorimi i bcrypt për hashim të sigurt
- Salt automatik për çdo password
- Verifikimi me `verify_password()`

### JWT Authentication
- Token creation me user ID dhe role
- Token expiration (24 orë default)
- Secure token storage në frontend

### Role-Based Access Control
- ADMIN: Akses i plotë
- STAFF: Menaxhim i porosive
- CLIENT/GUEST: Vetëm shikim dhe krijim porosish

## Performance Optimizations

1. **Eager Loading**: Përdorimi i `joinedload()` për të shmangur N+1 queries
2. **Selective Loading**: Loading vetëm i fushave të nevojshme
3. **Database Indexes**: Indexes strategjike për query të shpejta
4. **Pagination**: Pagination për listat e mëdha
5. **Query Optimization**: Optimizim i SQL queries përmes SQLAlchemy

## Testing

Backend-i përmban teste për:
- API endpoints (test_menu_item_api.py, test_order_api.py)
- Services (test_order_service.py, test_menu_item_service.py)
- Repositories (test_order_repository.py, test_menu_item_repository.py)

Ekzekutimi: `pytest` në `backend/` directory.

---

**Kjo dokumentacion përshkruan implementimin aktual të backend-it pa ndryshime.**

