# Coffee Order Management System

**Project Title:** Coffee Order Management System  
**Document Type:** System Purpose and Design Document (SPDD)  
**Version:** 1.0  
**Date:** Janar 2025  
**Author:** [Ema Miftari, Flandra Sylejmani, Vlera Sadiku]  
**Institution:** [UBT]  
**Course:** Sistemet e Procesimit

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Purpose and Scope](#2-system-purpose-and-scope)
3. [High-Level System Architecture](#3-high-level-system-architecture)
4. [Database Design](#4-database-design)
5. [Backend API Specification](#5-backend-api-specification)
6. [Order Status Workflow](#6-order-status-workflow)
7. [Reporting Logic](#7-reporting-logic)
8. [Advanced Concepts and Future Work](#8-advanced-concepts-and-future-work)
9. [Conclusion and Future Recommendations](#9-conclusion-and-future-recommendations)
10. [References](#10-references)
11. [Originality Statement](#11-originality-statement)

---

## 1. Introduction
The Coffee Order Management System is a web-based application designed to streamline order processing and management operations in café environments. This document provides a comprehensive overview of the system's purpose, architecture, design decisions, and implementation details. The system has been developed using modern web technologies following best practices in software engineering, including layered architecture, RESTful API design, and containerized deployment.

This document serves as the System Purpose and Design Document (SPDD) and covers all aspects of the system from high-level architecture to detailed API specifications. It is intended for academic evaluation and demonstrates understanding of software design principles, database modeling, API design, and system integration.

---

## 2. System Purpose and Scope

The Coffee Order Management System addresses the need for efficient order processing and management in café environments. Traditional paper-based or basic point-of-sale systems often lack the flexibility to track order status, generate meaningful reports, and manage menu items dynamically. This system provides a comprehensive solution that enables café staff to manage menu items, process customer orders, track order status through a defined workflow, and generate analytical reports.

The primary purpose of the system is to:
- **Streamline Order Processing**: Enable café staff to create orders quickly and accurately, reducing errors and improving customer service.
- **Track Order Lifecycle**: Provide visibility into order status from creation to completion or cancellation, ensuring orders are processed efficiently.
- **Manage Menu Items**: Allow dynamic management of menu items, including pricing, availability, and categorization.
- **Generate Business Insights**: Provide daily and monthly reports that help café management understand sales patterns and make informed decisions.

### 2.2 Problems Solved
The system addresses several key challenges in café operations:
1. **Order Tracking**: Without a proper system, staff may lose track of orders, leading to delays and customer dissatisfaction. The system provides real-time order status tracking with a complete history of status changes.
2. **Menu Management**: Manually updating menus and prices is error-prone. The system provides a centralized interface for managing menu items with validation to ensure data consistency.
3. **Reporting and Analytics**: Understanding sales patterns requires manual calculation or expensive POS systems. The system provides automated reporting with key metrics such as order count, total revenue, and average order value.
4. **Data Consistency**: Manual order entry can lead to pricing errors or incorrect totals. The system enforces pricing from menu items and automatically calculates totals, ensuring accuracy.

### 2.3 Target Users
The system is designed for café staff members who are responsible for:
- **Baristas**: Create orders, update order status as items are prepared, and mark orders as completed.
- **Cashiers**: Process orders, handle payments (future enhancement), and manage customer interactions.
- **Managers**: Manage menu items, view reports, and monitor overall café operations.

The system assumes users have basic computer literacy and familiarity with web applications. The user interface is designed to be intuitive and require minimal training.
### 2.4 Functional Scope
The system provides the following functional capabilities:

#### 2.4.1 Menu Management
- Create, read, update, and delete menu items
- Categorize menu items (e.g., coffee, tea, pastries)
- Set pricing and availability status
- Search and filter menu items by category and availability

#### 2.4.2 Order Management
- Create orders with multiple menu items and quantities
- View order details including items, quantities, and totals
- List all orders with pagination support
- Automatic calculation of line totals and order totals

#### 2.4.3 Order Status Workflow
- Track order status through defined states: NEW, IN_PROGRESS, COMPLETED, CANCELED
- Enforce valid status transitions based on business rules
- Maintain complete history of status changes with timestamps
- Prevent invalid status transitions (e.g., cannot change COMPLETED orders)

#### 2.4.4 Reporting
- Generate daily reports for a specific date
- Generate monthly reports for a specific month
- Calculate key metrics: order count, total revenue, average order value
- Export reports to CSV format
- Print-friendly report layouts

### 2.5 Non-Functional Scope
The system addresses the following non-functional requirements:

Performance
- API response times under 500ms for standard operations
- Support for concurrent users (tested with multiple simultaneous requests)
- Efficient database queries with appropriate indexing

Scalability
- Architecture designed to support horizontal scaling (conceptual)
- Stateless backend design allows multiple backend instances
- Database connection pooling for efficient resource utilization

Security
- Input validation at both client and server levels
- SQL injection prevention through SQLAlchemy ORM
- CORS configuration to restrict frontend origins
- Environment-based configuration for sensitive data

Maintainability
- Layered architecture separating concerns (API, service, repository)
- Comprehensive test coverage for critical business logic
- Database migrations managed through Alembic
- Docker-based deployment for consistent environments

Usability
- Responsive web interface accessible on desktop and tablet devices
- Intuitive navigation and clear visual feedback
- Error messages that guide users to correct issues
- Loading states and progress indicators

## 3.High-Level System Architecture
### 3.1 Architecture Overview
The Coffee Order Management System follows a three-tier architecture pattern consisting of:

1. **Presentation Layer**: React-based web application
2. **Application Layer**: FastAPI REST API backend
3. **Data Layer**: PostgreSQL relational database

This architecture promotes separation of concerns, allowing each layer to be developed, tested, and deployed independently. The system communicates through well-defined REST APIs, ensuring loose coupling between frontend and backend components.
### 3.2 Component Architecture

#### 3.2.1 Frontend (Presentation Layer)
The frontend is built using React 18 with TypeScript and Vite as the build tool. The architecture follows a component-based design pattern:

**Technology Stack:**
- **React 18**: UI library for building interactive user interfaces
- **TypeScript**: Type-safe JavaScript for improved code quality
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework for styling
- **React Router**: Client-side routing for single-page application navigation
- **React Query**: Data fetching and caching library
- **Axios**: HTTP client for API communication

**Frontend Structure:**
```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   │   ├── layout/     # Layout components (Navbar, AppLayout)
│   │   ├── ui/         # Generic UI components (Button, Input, Table)
│   │   ├── menu/       # Menu-specific components
│   │   ├── orders/     # Order-specific components
│   │   └── reports/    # Report-specific components
│   ├── pages/          # Page components (MenuPage, OrdersPage)
│   ├── services/       # API service layer
│   ├── types/          # TypeScript type definitions
│   ├── router/         # Route configuration
│   └── styles/         # Global styles
```

**Key Design Patterns:**
- **Component Composition**: Small, reusable components combined to build complex UIs
- **Container/Presenter Pattern**: Pages handle data fetching, components handle presentation
- **Service Layer**: Centralized API communication through service modules
- **Type Safety**: Strict TypeScript typing throughout the application

#### 3.2.2 Backend (Application Layer)
The backend is built using FastAPI, a modern Python web framework. The architecture follows a layered design pattern:

**Technology Stack:**
- **FastAPI**: High-performance Python web framework with automatic API documentation
- **SQLAlchemy**: Python ORM for database interactions
- **Alembic**: Database migration tool
- **Pydantic**: Data validation using Python type annotations
- **PostgreSQL**: Relational database management system
- **Uvicorn**: ASGI server for running FastAPI applications

**Backend Structure:**
```
backend/
├── app/
│   ├── api/            # API route handlers (REST endpoints)
│   ├── core/           # Core configuration (settings, logging)
│   ├── db/             # Database configuration and session management
│   ├── models/         # SQLAlchemy ORM models
│   ├── schemas/        # Pydantic schemas (request/response DTOs)
│   ├── services/       # Business logic layer
│   ├── repositories/   # Data access layer
│   └── main.py         # Application entry point
├── alembic/            # Database migration scripts
└── tests/              # Automated tests
```

**Layered Architecture:**
1. **API Layer**: Handles HTTP requests, validates input, returns responses
2. **Service Layer**: Implements business logic and validation rules
3. **Repository Layer**: Abstracts database operations
4. **Model Layer**: Defines database schema and relationships

This separation ensures that business logic is independent of API details and database implementation, making the system more maintainable and testable.

#### 3.2.3 Database (Data Layer)

PostgreSQL serves as the persistent data store. The database schema is managed through Alembic migrations, ensuring version control and reproducibility.

**Database Features:**
- Relational data model with foreign key constraints
- Indexes on frequently queried columns (status, created_at, category)
- Transaction support for data consistency
- ACID compliance for reliable data operations

### 3.3 Component Interactions

Request Flow
When a user interacts with the frontend application, the following flow occurs:

1. **User Action**: User clicks a button or submits a form in the React application
2. **Frontend Service**: React component calls a service function (e.g., `menuService.createMenuItem()`)
3. **HTTP Request**: Axios sends HTTP request to backend API endpoint
4. **API Handler**: FastAPI route handler receives request and validates input using Pydantic schemas
5. **Service Layer**: API handler calls service layer method, which implements business logic
6. **Repository Layer**: Service calls repository method to interact with database
7. **Database Query**: SQLAlchemy executes SQL query against PostgreSQL
8. **Response Flow**: Data flows back through layers, transformed at each level
9. **Frontend Update**: React Query updates UI with new data

#### 3.3.2 Data Flow Example: Creating an Order
1. User selects menu items and quantities in the frontend
2. Frontend validates input (quantities > 0, at least one item)
3. Frontend sends POST request to `/api/v1/orders` with order data
4. Backend API handler validates request schema
5. Service layer validates business rules (menu items exist, are available, quantities valid)
6. Service layer calculates totals using menu item prices
7. Repository layer creates Order and OrderItem records in database
8. Database transaction commits
9. Backend returns OrderRead DTO with complete order information
10. Frontend updates UI and navigates to order details page

### 3.4 Deployment Architecture
The system is containerized using Docker and orchestrated with Docker Compose:

**Container Structure:**
- **PostgreSQL Container**: Database service with persistent volume
- **Backend Container**: FastAPI application with Alembic migrations
- **Frontend Container**: Nginx serving static React build files

**Network Configuration:**
- All containers communicate through a Docker bridge network
- Backend connects to PostgreSQL using service name (not localhost)
- Frontend communicates with backend through exposed ports

**Data Persistence:**
- PostgreSQL data stored in Docker named volume
- Data persists across container restarts
- Volume can be backed up and restored independently

### 3.5 Logical Architecture Diagram Description
The logical architecture can be visualized as follows:

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Browser                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         React Application (Frontend)                   │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐          │  │
│  │  │  Pages   │  │Components│  │ Services │          │  │
│  │  └──────────┘  └──────────┘  └──────────┘          │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP/REST API
                        │ (JSON)
┌───────────────────────▼─────────────────────────────────────┐
│              FastAPI Backend (Application Layer)            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │   API    │  │ Service  │  │Repository│  │  Models  │ │
│  │  Routes  │  │  Layer   │  │  Layer   │  │          │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
└───────────────────────┬─────────────────────────────────────┘
                        │ SQL Queries
                        │ (SQLAlchemy ORM)
┌───────────────────────▼─────────────────────────────────────┐
│              PostgreSQL Database (Data Layer)               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │  Orders  │  │MenuItems │  │OrderItems│  │StatusHist│ │
│  │  Table   │  │  Table   │  │  Table   │  │  Table   │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
└─────────────────────────────────────────────────────────────┘
```

This architecture ensures clear separation of concerns and allows each layer to evolve independently while maintaining well-defined interfaces between layers.

---

## 4. Database Design
### 4.1 Entity-Relationship Model

The database consists of four main entities: MenuItem, Order, OrderItem, and OrderStatusHistory. These entities represent the core business concepts of the system.

#### 4.1.1 Entity Descriptions
**MenuItem Entity**
Represents a product available for purchase in the café menu. Each menu item has a unique name, belongs to a category, has a price, and can be marked as active or inactive.

**Order Entity**
Represents a customer order containing one or more menu items. Each order has a unique identifier, creation timestamp, current status, and total amount.

**OrderItem Entity**
Represents a line item within an order, linking an order to a specific menu item with a quantity and unit price. This entity enables the many-to-many relationship between orders and menu items.

**OrderStatusHistory Entity**
Maintains a complete audit trail of order status changes, recording each transition with timestamps and optional notes.

### 4.2 Database Schema
MenuItem Table

**Table Name:** `menu_items`

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, NOT NULL, AUTO_INCREMENT | Unique identifier |
| name | VARCHAR(255) | NOT NULL, UNIQUE, INDEXED | Menu item name |
| category | VARCHAR(100) | NOT NULL, INDEXED | Category (e.g., "coffee", "tea") |
| description | TEXT | NULLABLE | Optional description |
| price | NUMERIC(10,2) | NOT NULL | Price in currency units |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Availability status |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- Primary key index on `id`
- Unique index on `name`
- Index on `category` for filtering
- Index on `is_active` for availability queries

**Business Rules:**
- Menu item names must be unique
- Price must be greater than zero (enforced at application level)
- Category cannot be empty

#### 4.2.2 Order Table

**Table Name:** `orders`

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, NOT NULL, AUTO_INCREMENT | Unique identifier |
| customer_name | VARCHAR(255) | NULLABLE | Optional customer name |
| status | VARCHAR(32) | NOT NULL, DEFAULT 'NEW', INDEXED | Current order status |
| total_amount | NUMERIC(10,2) | NOT NULL, DEFAULT 0 | Calculated order total |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- Primary key index on `id`
- Index on `status` for status-based queries
- Index on `created_at` for reporting queries

**Business Rules:**
- Status must be one of: NEW, IN_PROGRESS, COMPLETED, CANCELED
- Total amount is calculated from order items and stored for performance

#### 4.2.3 OrderItem Table
**Table Name:** `order_items`

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, NOT NULL, AUTO_INCREMENT | Unique identifier |
| order_id | INTEGER | NOT NULL, FOREIGN KEY, INDEXED | Reference to orders table |
| menu_item_id | INTEGER | NOT NULL, FOREIGN KEY, INDEXED | Reference to menu_items table |
| quantity | INTEGER | NOT NULL | Quantity ordered |
| unit_price | NUMERIC(10,2) | NOT NULL | Price at time of order |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |

**Foreign Keys:**
- `order_id` → `orders.id` (ON DELETE CASCADE)
- `menu_item_id` → `menu_items.id` (ON DELETE RESTRICT)

**Indexes:**
- Primary key index on `id`
- Index on `order_id` for order queries
- Index on `menu_item_id` for menu item queries

**Business Rules:**
- Quantity must be greater than zero
- Unit price is stored at order time to preserve historical pricing
- Order items are deleted when parent order is deleted (CASCADE)
- Menu items cannot be deleted if referenced by orders (RESTRICT)

OrderStatusHistory Table

**Table Name:** `order_status_history`

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, NOT NULL, AUTO_INCREMENT | Unique identifier |
| order_id | INTEGER | NOT NULL, FOREIGN KEY, INDEXED | Reference to orders table |
| from_status | VARCHAR(32) | NULLABLE | Previous status (NULL for initial state) |
| to_status | VARCHAR(32) | NOT NULL | New status |
| note | TEXT | NULLABLE | Optional note about status change |
| changed_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Timestamp of status change |

**Foreign Keys:**
- `order_id` → `orders.id` (ON DELETE CASCADE)

**Indexes:**
- Primary key index on `id`
- Index on `order_id` for order history queries

**Business Rules:**
- Every status change creates a new history record
- History records are ordered by `changed_at` for chronological display
- History records are deleted when parent order is deleted (CASCADE)

### 4.3 Relationships
 Order to OrderItem (One-to-Many)

Each order can contain multiple order items. This is a one-to-many relationship where:
- One Order has many OrderItems
- Each OrderItem belongs to exactly one Order
- Implemented via foreign key `order_id` in `order_items` table

**Cardinality:** 1:N
#### 4.3.2 MenuItem to OrderItem (One-to-Many)

Each menu item can appear in multiple order items across different orders. This relationship:
- One MenuItem can be referenced by many OrderItems
- Each OrderItem references exactly one MenuItem
- Implemented via foreign key `menu_item_id` in `order_items` table

**Cardinality:** 1:N

#### 4.3.3 Order to OrderStatusHistory (One-to-Many)

Each order has a history of status changes. This relationship:
- One Order has many OrderStatusHistory records
- Each OrderStatusHistory record belongs to exactly one Order
- Implemented via foreign key `order_id` in `order_status_history` table

**Cardinality:** 1:N

### 4.4 Normalization

The database design follows Third Normal Form (3NF) principles:

**First Normal Form (1NF):**
- All tables have atomic values (no repeating groups)
- Each column contains a single value
- Each row is uniquely identifiable

**Second Normal Form (2NF):**
- All non-key attributes are fully dependent on the primary key
- OrderItem table stores unit_price to avoid dependency on MenuItem price changes

**Third Normal Form (3NF):**
- No transitive dependencies
- All attributes depend directly on the primary key
- Category is stored in MenuItem table (not normalized further as it's a simple attribute)

**Denormalization Decisions:**
- `total_amount` in Order table: Denormalized for performance, calculated from OrderItems but stored for quick access
- `unit_price` in OrderItem table: Denormalized to preserve historical pricing even if menu item price changes

### 4.5 Data Integrity Constraints

**Primary Keys:**
- All tables have integer primary keys with auto-increment
- Ensures uniqueness and provides efficient indexing

**Foreign Keys:**
- OrderItem.order_id → Order.id (CASCADE delete)
- OrderItem.menu_item_id → MenuItem.id (RESTRICT delete)
- OrderStatusHistory.order_id → Order.id (CASCADE delete)

**Check Constraints:**
- Status values enforced at application level (enum validation)
- Quantity > 0 enforced at application level
- Price > 0 enforced at application level

**Unique Constraints:**
- MenuItem.name must be unique

**Not Null Constraints:**
- Critical fields marked as NOT NULL to ensure data completeness
- Timestamps automatically set by database defaults

### 4.6 ER Diagram Description

The Entity-Relationship diagram can be described textually as follows:

```
MenuItem (1) ────────< (N) OrderItem (N) >─────── (1) Order
                                                         │
                                                         │
                                                         │ (1)
                                                         │
                                                         │
                                                         ▼
                                              OrderStatusHistory (N)
```

**Relationship Details:**
- MenuItem to OrderItem: One menu item can appear in many order items (different orders, different quantities)
- Order to OrderItem: One order contains many order items
- Order to OrderStatusHistory: One order has many status history entries

This design ensures referential integrity while allowing flexible order creation and complete audit trails.

## 5. Backend API Specification
### 5.1 API Overview

The backend API follows RESTful principles and uses JSON for data exchange. All endpoints are versioned under the `/api/v1` prefix to allow for future API evolution without breaking existing clients.

**Base URL:** `http://localhost:8000/api/v1` (development)  
**Content-Type:** `application/json`  
**API Documentation:** Available at `/docs` (Swagger UI) and `/redoc` (ReDoc)

### 5.2 API Versioning
The API uses URL-based versioning with the prefix `/api/v1`. This approach:
- Allows multiple API versions to coexist
- Provides clear version identification
- Enables gradual migration to new versions

### 5.3 Menu Items Endpoints

#### 5.3.1 List Menu Items

**Endpoint:** `GET /menu-items`

**Description:** Retrieves a paginated list of menu items with optional filtering.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| category | string | No | null | Filter by category |
| is_available | boolean | No | null | Filter by availability |
| page | integer | No | 1 | Page number (≥ 1) |
| page_size | integer | No | 10 | Items per page (1-100) |

**Response:** `200 OK`

```json
{
  "total": 25,
  "items": [
    {
      "id": 1,
      "name": "Espresso",
      "category": "coffee",
      "description": "Strong coffee shot",
      "price": "2.50",
      "is_available": true,
      "created_at": "2025-01-01T10:00:00Z",
      "updated_at": "2025-01-01T10:00:00Z"
    }
  ]
}
```

**Error Responses:**
- `422 Unprocessable Entity`: Invalid query parameters
- `500 Internal Server Error`: Server error

#### 5.3.2 Get Menu Item

**Endpoint:** `GET /menu-items/{item_id}`

**Description:** Retrieves a single menu item by ID.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| item_id | integer | Menu item identifier |

**Response:** `200 OK`

```json
{
  "id": 1,
  "name": "Espresso",
  "category": "coffee",
  "description": "Strong coffee shot",
  "price": "2.50",
  "is_available": true,
  "created_at": "2025-01-01T10:00:00Z",
  "updated_at": "2025-01-01T10:00:00Z"
}
```

**Error Responses:**
- `404 Not Found`: Menu item not found
- `422 Unprocessable Entity`: Invalid item_id format

#### 5.3.3 Create Menu Item

**Endpoint:** `POST /menu-items`

**Description:** Creates a new menu item.

**Request Body:**

```json
{
  "name": "Cappuccino",
  "category": "coffee",
  "description": "Espresso with steamed milk",
  "price": "3.50",
  "is_available": true
}
```

**Validation Rules:**
- `name`: Required, non-empty string, must be unique
- `category`: Required, non-empty string
- `description`: Optional string
- `price`: Required, must be greater than zero
- `is_available`: Optional boolean, defaults to true

**Response:** `201 Created`

```json
{
  "id": 2,
  "name": "Cappuccino",
  "category": "coffee",
  "description": "Espresso with steamed milk",
  "price": "3.50",
  "is_available": true,
  "created_at": "2025-01-01T11:00:00Z",
  "updated_at": "2025-01-01T11:00:00Z"
}
```

**Error Responses:**
- `400 Bad Request`: Validation error (e.g., price ≤ 0)
- `409 Conflict`: Menu item name already exists
- `422 Unprocessable Entity`: Invalid request format

#### 5.3.4 Update Menu Item

**Endpoint:** `PUT /menu-items/{item_id}`

**Description:** Updates an existing menu item. All fields are optional; only provided fields are updated.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| item_id | integer | Menu item identifier |

**Request Body:**

```json
{
  "name": "Cappuccino Grande",
  "price": "4.00",
  "is_available": false
}
```

**Response:** `200 OK`

```json
{
  "id": 2,
  "name": "Cappuccino Grande",
  "category": "coffee",
  "description": "Espresso with steamed milk",
  "price": "4.00",
  "is_available": false,
  "created_at": "2025-01-01T11:00:00Z",
  "updated_at": "2025-01-01T12:00:00Z"
}
```

**Error Responses:**
- `404 Not Found`: Menu item not found
- `400 Bad Request`: Validation error
- `409 Conflict`: New name conflicts with existing menu item

#### 5.3.5 Delete Menu Item

**Endpoint:** `DELETE /menu-items/{item_id}`

**Description:** Deletes a menu item. Cannot delete if referenced by existing orders.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| item_id | integer | Menu item identifier |

**Response:** `204 No Content`

**Error Responses:**
- `404 Not Found`: Menu item not found
- `409 Conflict`: Menu item is referenced by orders (cannot delete)

### 5.4 Orders Endpoints

#### 5.4.1 Create Order

**Endpoint:** `POST /orders`

**Description:** Creates a new order with one or more menu items.

**Request Body:**

```json
{
  "items": [
    {
      "menu_item_id": 1,
      "quantity": 2
    },
    {
      "menu_item_id": 2,
      "quantity": 1
    }
  ]
}
```

**Validation Rules:**
- `items`: Required, must contain at least one item
- `menu_item_id`: Required, must exist and be available
- `quantity`: Required, must be greater than zero

**Response:** `201 Created`

```json
{
  "id": 1,
  "created_at": "2025-01-01T13:00:00Z",
  "status": "NEW",
  "total_amount": "8.50",
  "items": [
    {
      "id": 1,
      "menu_item_id": 1,
      "name": "Espresso",
      "unit_price": "2.50",
      "quantity": 2,
      "line_total": "5.00"
    },
    {
      "id": 2,
      "menu_item_id": 2,
      "name": "Cappuccino",
      "unit_price": "3.50",
      "quantity": 1,
      "line_total": "3.50"
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request`: Validation error (empty items, invalid quantity)
- `404 Not Found`: Menu item not found
- `409 Conflict`: Menu item not available

#### 5.4.2 Get Order

**Endpoint:** `GET /orders/{order_id}`

**Description:** Retrieves a single order with all order items.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| order_id | integer | Order identifier |

**Response:** `200 OK`

```json
{
  "id": 1,
  "created_at": "2025-01-01T13:00:00Z",
  "status": "IN_PROGRESS",
  "total_amount": "8.50",
  "items": [
    {
      "id": 1,
      "menu_item_id": 1,
      "name": "Espresso",
      "unit_price": "2.50",
      "quantity": 2,
      "line_total": "5.00"
    }
  ]
}
```

**Error Responses:**
- `404 Not Found`: Order not found

#### 5.4.3 List Orders

**Endpoint:** `GET /orders`

**Description:** Retrieves a paginated list of orders.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | integer | No | 1 | Page number (≥ 1) |
| page_size | integer | No | 10 | Items per page (1-100) |

**Response:** `200 OK`

```json
{
  "total": 50,
  "items": [
    {
      "id": 1,
      "created_at": "2025-01-01T13:00:00Z",
      "status": "NEW",
      "total_amount": "8.50"
    }
  ]
}
```

### 5.5 Order Status Endpoints

#### 5.5.1 Update Order Status

**Endpoint:** `PATCH /orders/{order_id}/status`

**Description:** Updates the status of an order according to workflow rules.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| order_id | integer | Order identifier |

**Request Body:**

```json
{
  "new_status": "IN_PROGRESS",
  "note": "Started preparing order"
}
```

**Validation Rules:**
- `new_status`: Required, must be valid status enum value
- Status transition must be allowed by workflow rules
- Cannot update COMPLETED or CANCELED orders
- Cannot set status to same current status

**Response:** `200 OK`

```json
{
  "id": 1,
  "created_at": "2025-01-01T13:00:00Z",
  "status": "IN_PROGRESS",
  "total_amount": "8.50",
  "items": [...]
}
```

**Error Responses:**
- `400 Bad Request`: Invalid status value
- `404 Not Found`: Order not found
- `409 Conflict`: Status transition not allowed

#### 5.5.2 Get Order Status History

**Endpoint:** `GET /orders/{order_id}/status-history`

**Description:** Retrieves the complete status change history for an order.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| order_id | integer | Order identifier |

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "old_status": null,
    "new_status": "NEW",
    "note": null,
    "changed_at": "2025-01-01T13:00:00Z"
  },
  {
    "id": 2,
    "old_status": "NEW",
    "new_status": "IN_PROGRESS",
    "note": "Started preparing",
    "changed_at": "2025-01-01T13:05:00Z"
  }
]
```

**Error Responses:**
- `404 Not Found`: Order not found

### 5.6 Reports Endpoints

#### 5.6.1 Get Daily Report

**Endpoint:** `GET /reports/daily`

**Description:** Retrieves daily aggregated metrics for a specific date or date range.

**Query Parameters (Single Date):**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| date | string | Yes* | Date in YYYY-MM-DD format |

**Query Parameters (Date Range):**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| start_date | string | Yes* | Start date in YYYY-MM-DD format |
| end_date | string | Yes* | End date in YYYY-MM-DD format |

*Either `date` or both `start_date` and `end_date` must be provided.

**Response (Single Date):** `200 OK`

```json
{
  "period": "2025-01-15",
  "order_count": 25,
  "total_revenue": "187.50",
  "average_order_value": "7.50"
}
```

**Response (Date Range):** `200 OK`

```json
{
  "items": [
    {
      "period": "2025-01-15",
      "order_count": 25,
      "total_revenue": "187.50",
      "average_order_value": "7.50"
    },
    {
      "period": "2025-01-16",
      "order_count": 30,
      "total_revenue": "225.00",
      "average_order_value": "7.50"
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request`: Invalid date format or date range
- `422 Unprocessable Entity`: Missing required parameters

#### 5.6.2 Get Monthly Report

**Endpoint:** `GET /reports/monthly`

**Description:** Retrieves monthly aggregated metrics for a specific month or month range.

**Query Parameters (Single Month):**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| year | integer | Yes* | Year (2000-2100) |
| month | integer | Yes* | Month (1-12) |

**Query Parameters (Month Range):**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| start_month | string | Yes* | Start month in YYYY-MM format |
| end_month | string | Yes* | End month in YYYY-MM format |

*Either `year`/`month` or both `start_month` and `end_month` must be provided.

**Response (Single Month):** `200 OK`

```json
{
  "period": "2025-01",
  "order_count": 750,
  "total_revenue": "5625.00",
  "average_order_value": "7.50"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid month/year or month range
- `422 Unprocessable Entity`: Missing required parameters

### 5.7 Error Response Format

All error responses follow a consistent format:

```json
{
  "error": {
    "message": "Error description",
    "details": {
      "field": "Specific validation error"
    }
  }
}
```

**Common HTTP Status Codes:**
- `200 OK`: Successful GET, PUT, PATCH requests
- `201 Created`: Successful POST requests
- `204 No Content`: Successful DELETE requests
- `400 Bad Request`: Client error (validation, business rule violation)
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict (e.g., duplicate name)
- `422 Unprocessable Entity`: Request format error
- `500 Internal Server Error`: Server error

---

## 6. Order Status Workflow

### 6.1 Order Lifecycle

Orders progress through a defined lifecycle with four distinct states. This workflow ensures orders are processed systematically and provides visibility into order status at all times.

### 6.2 Order Statuses

The system defines four order statuses:

1. **NEW**: Initial status when an order is created. The order has been placed but preparation has not yet begun.

2. **IN_PROGRESS**: The order is being prepared. Staff has started working on the order items.

3. **COMPLETED**: The order has been fulfilled and is ready for pickup or delivery. This is a terminal state.

4. **CANCELED**: The order has been canceled and will not be fulfilled. This is a terminal state.

### 6.3 Allowed Status Transitions

The system enforces strict rules regarding status transitions to maintain data integrity and reflect realistic business processes.

**Transition Rules:**

| Current Status | Allowed Transitions | Business Logic |
|---------------|-------------------|----------------|
| NEW | → IN_PROGRESS<br>→ CANCELED | Order can be started or canceled before preparation begins |
| IN_PROGRESS | → COMPLETED<br>→ CANCELED | Order can be completed or canceled during preparation |
| COMPLETED | (none) | Terminal state - no further changes allowed |
| CANCELED | (none) | Terminal state - no further changes allowed |

**Invalid Transitions:**
- NEW → COMPLETED (must go through IN_PROGRESS)
- COMPLETED → IN_PROGRESS (cannot revert completed orders)
- CANCELED → NEW (cannot reactivate canceled orders)
- Any status → Same status (no redundant updates)

### 6.4 Business Rules and Validation

#### 6.4.1 Status Update Validation

When updating order status, the system validates:

1. **Order Existence**: The order must exist in the database
2. **Status Value**: The new status must be a valid enum value
3. **Transition Validity**: The transition from current status to new status must be allowed
4. **Terminal State Protection**: Orders in COMPLETED or CANCELED states cannot be modified
5. **Duplicate Prevention**: Cannot set status to the same current status

#### 6.4.2 Implementation Logic

The workflow validation is implemented in the service layer:

```python
ALLOWED_TRANSITIONS = {
    OrderStatus.NEW: {OrderStatus.IN_PROGRESS, OrderStatus.CANCELED},
    OrderStatus.IN_PROGRESS: {OrderStatus.COMPLETED, OrderStatus.CANCELED},
    OrderStatus.COMPLETED: set(),
    OrderStatus.CANCELED: set(),
}
```

When a status update is requested:
1. System retrieves current order status
2. Validates new status is in allowed transitions set
3. If valid, updates order status and creates history record
4. If invalid, returns 409 Conflict error

### 6.5 Status History Tracking

#### 6.5.1 History Record Creation

Every status change creates a new record in the `order_status_history` table. This ensures a complete audit trail of order processing.

**History Record Fields:**
- `order_id`: Reference to the order
- `from_status`: Previous status (NULL for initial NEW status)
- `to_status`: New status (always present)
- `note`: Optional note explaining the status change
- `changed_at`: Timestamp of the change (automatically set)

#### 6.5.2 History Retrieval

Status history is retrieved chronologically, ordered by `changed_at` timestamp. This allows users to see the progression of an order from creation to completion or cancellation.

**Use Cases:**
- Staff can review order processing timeline
- Management can analyze order processing times
- Disputes can be resolved using historical data
- Performance metrics can be calculated from timestamps

#### 6.5.3 History Display

In the frontend, status history is displayed as a table showing:
- Previous status → New status transition
- Timestamp of change
- Optional note explaining the change
- Visual highlighting of the most recent change

### 6.6 Workflow Benefits

The defined workflow provides several benefits:

1. **Process Standardization**: All orders follow the same process, reducing errors
2. **Status Visibility**: Staff always know the current state of any order
3. **Audit Trail**: Complete history enables accountability and analysis
4. **Data Integrity**: Prevents invalid state transitions
5. **Business Logic Enforcement**: Rules are enforced at the system level, not just user training

---

## 7. Reporting Logic

### 7.1 Reporting Overview

The reporting system provides aggregated metrics to help café management understand business performance. Reports are generated for daily and monthly periods, focusing on completed orders to reflect actual business transactions.

### 7.2 Report Types

#### 7.2.1 Daily Reports

Daily reports aggregate metrics for a specific calendar day. These reports help identify daily sales patterns and operational efficiency.

**Report Period:** Single day (YYYY-MM-DD) or date range

**Use Cases:**
- Daily sales review
- Identifying peak hours and days
- Comparing day-to-day performance
- Operational planning

#### 7.2.2 Monthly Reports

Monthly reports aggregate metrics for a calendar month. These reports provide higher-level insights for strategic planning.

**Report Period:** Single month (YYYY-MM) or month range

**Use Cases:**
- Monthly performance review
- Trend analysis over time
- Budget planning
- Strategic decision making

### 7.3 Metrics Definition

#### 7.3.1 Order Count

**Definition:** Total number of completed orders in the reporting period.

**Formula:**
```
Order Count = COUNT(DISTINCT orders.id) 
WHERE orders.status = 'COMPLETED' 
AND DATE(orders.created_at) = [report_date]
```

**Business Meaning:** Indicates the volume of transactions processed. Higher order count suggests busier operations or more efficient processing.

**Calculation Level:** Database aggregation using SQL COUNT function.

#### 7.3.2 Total Revenue

**Definition:** Sum of total amounts from all completed orders in the reporting period.

**Formula:**
```
Total Revenue = SUM(orders.total_amount)
WHERE orders.status = 'COMPLETED'
AND DATE(orders.created_at) = [report_date]
```

**Business Meaning:** Represents the total income from completed orders. This is the primary financial metric for revenue tracking.

**Calculation Level:** Database aggregation using SQL SUM function on the `total_amount` column, which is pre-calculated and stored for performance.

#### 7.3.3 Average Order Value

**Definition:** Mean value of completed orders in the reporting period.

**Formula:**
```
Average Order Value = Total Revenue / Order Count
```

**Alternative SQL Formula:**
```
Average Order Value = AVG(orders.total_amount)
WHERE orders.status = 'COMPLETED'
AND DATE(orders.created_at) = [report_date]
```

**Business Meaning:** Indicates the average spending per customer transaction. Higher values suggest customers are purchasing more items or higher-value items.

**Calculation Level:** Can be calculated as division of aggregated values or using SQL AVG function.

### 7.4 Aggregation Implementation

#### 7.4.1 Database-Level Aggregation

Reports use SQL aggregation functions to calculate metrics efficiently at the database level:

**Daily Report Query Structure:**
```sql
SELECT 
    DATE(orders.created_at) AS period,
    COUNT(*) AS order_count,
    COALESCE(SUM(orders.total_amount), 0) AS total_revenue
FROM orders
WHERE orders.status = 'COMPLETED'
    AND DATE(orders.created_at) >= :start_date
    AND DATE(orders.created_at) <= :end_date
GROUP BY DATE(orders.created_at)
ORDER BY period ASC
```

**Monthly Report Query Structure:**
```sql
SELECT 
    DATE_TRUNC('month', orders.created_at) AS period,
    COUNT(*) AS order_count,
    COALESCE(SUM(orders.total_amount), 0) AS total_revenue
FROM orders
WHERE orders.status = 'COMPLETED'
    AND orders.created_at >= :start_timestamp
    AND orders.created_at <= :end_timestamp
GROUP BY DATE_TRUNC('month', orders.created_at)
ORDER BY period ASC
```

#### 7.4.2 Service Layer Transformation

The service layer transforms raw aggregation results into report-specific DTOs:

1. **Repository Layer**: Executes SQL aggregation queries, returns raw rows
2. **Service Layer**: Transforms rows into report DTOs, calculates average order value
3. **API Layer**: Returns formatted JSON responses

**Transformation Logic:**
- Raw database results contain: period, order_count, total_revenue
- Service calculates: average_order_value = total_revenue / order_count (if count > 0)
- Handles edge cases: Returns 0 for average if no orders exist

#### 7.4.3 Performance Optimization

**Indexing Strategy:**
- Index on `orders.status` for filtering completed orders
- Index on `orders.created_at` for date-based filtering
- Composite index consideration for frequent queries

**Query Optimization:**
- Uses `total_amount` column (denormalized) instead of calculating from OrderItems
- Filters by status before aggregation to reduce dataset size
- Uses database date functions for efficient grouping

### 7.5 Report Filtering

#### 7.5.1 Completed Orders Only

Reports filter to include only orders with status `COMPLETED`. This ensures:
- Revenue reflects actual completed transactions
- Metrics are not inflated by canceled or in-progress orders
- Business insights reflect true performance

**Rationale:** Including all orders would skew metrics. For example, canceled orders should not contribute to revenue calculations.

#### 7.5.2 Date Filtering

Reports support flexible date filtering:

**Daily Reports:**
- Single date: Returns metrics for one specific day
- Date range: Returns daily breakdown for each day in range

**Monthly Reports:**
- Single month: Returns metrics for one specific month
- Month range: Returns monthly breakdown for each month in range

### 7.6 Report Export

Reports can be exported in CSV format for further analysis in spreadsheet applications:

**CSV Format:**
```csv
Period,Order Count,Total Revenue,Average Order Value
2025-01-15,25,187.50,7.50
2025-01-16,30,225.00,7.50
```

**Export Features:**
- Client-side CSV generation
- Automatic filename with date/month
- Print-friendly layout support

### 7.7 Report Use Cases

**Daily Reports:**
- End-of-day sales review
- Identifying best-selling days
- Staff scheduling based on daily patterns
- Inventory planning

**Monthly Reports:**
- Monthly financial review
- Trend analysis (comparing months)
- Budget vs. actual comparison
- Strategic planning for next month

---

## 8. Advanced Concepts and Future Work

This section describes advanced architectural concepts and potential future enhancements. These concepts are presented at a conceptual level and are not implemented in the current system but represent potential directions for system evolution.

### 8.1 Microservices Architecture

#### 8.1.1 Concept

The current system follows a monolithic architecture where all functionality is contained within a single FastAPI application. A microservices architecture would decompose this into smaller, independently deployable services.

**Proposed Service Decomposition:**

1. **Menu Service**: Manages menu items, categories, and pricing
2. **Order Service**: Handles order creation, retrieval, and management
3. **Status Service**: Manages order status workflow and history
4. **Report Service**: Generates and serves business reports
5. **Notification Service**: Sends notifications (email, SMS) for order updates

#### 8.1.2 Benefits

- **Independent Scaling**: Each service can be scaled based on demand
- **Technology Diversity**: Different services can use different technologies
- **Fault Isolation**: Failure in one service doesn't affect others
- **Team Autonomy**: Different teams can work on different services

#### 8.1.3 Challenges

- **Service Communication**: Requires robust inter-service communication
- **Data Consistency**: Distributed transactions become complex
- **Deployment Complexity**: More services mean more deployment coordination
- **Monitoring Overhead**: Need comprehensive monitoring across services

#### 8.1.4 Implementation Considerations

- Service mesh (e.g., Istio) for service communication
- API Gateway for unified entry point
- Distributed tracing for debugging
- Service discovery for dynamic service location

### 8.2 Event-Driven Architecture

#### 8.2.1 Concept

An event-driven architecture uses events to trigger and communicate between services. Events represent significant business occurrences that other parts of the system might need to react to.

**Proposed Events:**

1. **OrderCreated**: Triggered when a new order is created
   - Consumers: Notification service (send confirmation), Inventory service (update stock)

2. **OrderStatusChanged**: Triggered when order status updates
   - Consumers: Notification service (notify customer), Analytics service (update metrics)

3. **OrderCompleted**: Triggered when order reaches COMPLETED status
   - Consumers: Report service (update daily metrics), Payment service (process payment)

4. **MenuItemUpdated**: Triggered when menu item price or availability changes
   - Consumers: Cache service (invalidate cache), Display service (update menu boards)

#### 8.2.2 Message Broker: Apache Kafka

**Conceptual Implementation:**
- Kafka topics for each event type
- Producers publish events to topics
- Consumers subscribe to topics and process events
- Event schema registry for versioning

**Benefits:**
- Decoupled services (producers don't know consumers)
- Scalable event processing
- Event replay capability
- High throughput for event streaming

#### 8.2.3 Event Sourcing

**Concept:** Store all changes as a sequence of events rather than current state.

**Application:**
- Order state reconstructed from event history
- Complete audit trail built-in
- Time-travel debugging possible
- Event replay for system recovery

### 8.3 Caching Strategy

#### 8.3.1 Redis Integration

**Conceptual Use Cases:**

1. **Menu Item Cache**: Cache frequently accessed menu items
   - Key: `menu_item:{id}`
   - TTL: 1 hour
   - Invalidation: On menu item update

2. **Order Cache**: Cache recent orders for quick access
   - Key: `order:{id}`
   - TTL: 15 minutes
   - Invalidation: On order status update

3. **Report Cache**: Cache generated reports
   - Key: `report:daily:{date}` or `report:monthly:{year}-{month}`
   - TTL: 1 hour
   - Invalidation: On order completion

4. **Session Cache**: Store user session data
   - Key: `session:{session_id}`
   - TTL: 30 minutes

#### 8.3.2 Cache Patterns

**Cache-Aside Pattern:**
1. Application checks cache
2. If miss, fetch from database
3. Store in cache for future requests
4. Update cache on data modification

**Write-Through Pattern:**
1. Write to database and cache simultaneously
2. Ensures cache consistency
3. Higher write latency but consistent reads

**Cache Invalidation Strategy:**
- Time-based expiration (TTL)
- Event-based invalidation (on data change)
- Manual invalidation (admin actions)

### 8.4 CI/CD Pipeline

#### 8.4.1 Continuous Integration

**Conceptual Pipeline Stages:**

1. **Code Commit**: Developer pushes code to Git repository
2. **Automated Testing**: Run unit tests, integration tests, linting
3. **Build**: Create Docker images for backend and frontend
4. **Security Scanning**: Scan dependencies for vulnerabilities
5. **Artifact Storage**: Store build artifacts

**Tools:**
- GitHub Actions or GitLab CI for pipeline orchestration
- pytest for Python testing
- Vitest for frontend testing
- Docker for containerization
- SonarQube for code quality analysis

#### 8.4.2 Continuous Deployment

**Deployment Stages:**

1. **Staging Deployment**: Deploy to staging environment
2. **Integration Testing**: Run end-to-end tests
3. **Production Deployment**: Deploy to production (manual approval)
4. **Health Checks**: Verify deployment success
5. **Rollback**: Automatic rollback on failure

**Deployment Strategies:**
- Blue-Green Deployment: Run two identical environments, switch traffic
- Canary Deployment: Gradual rollout to subset of users
- Rolling Deployment: Update instances incrementally

### 8.5 Monitoring and Observability

#### 8.5.1 Metrics Collection: Prometheus

**Key Metrics:**

1. **Application Metrics:**
   - Request rate (requests per second)
   - Error rate (4xx, 5xx responses)
   - Response time (p50, p95, p99 percentiles)
   - Active orders count

2. **Business Metrics:**
   - Orders created per hour
   - Average order value
   - Order completion rate
   - Revenue per hour

3. **Infrastructure Metrics:**
   - CPU usage
   - Memory usage
   - Database connection pool usage
   - Disk I/O

#### 8.5.2 Visualization: Grafana

**Dashboard Concepts:**
- Real-time order processing dashboard
- Revenue trends over time
- Error rate monitoring
- System health overview
- Business KPI dashboard

#### 8.5.3 Logging and Tracing

**Structured Logging:**
- JSON-formatted logs for parsing
- Log levels: DEBUG, INFO, WARNING, ERROR
- Correlation IDs for request tracking

**Distributed Tracing:**
- Trace requests across services
- Identify performance bottlenecks
- Debug complex interactions

### 8.6 Scalability Considerations

#### 8.6.1 Horizontal Scaling

**Backend Scaling:**
- Multiple FastAPI instances behind load balancer
- Stateless design enables easy scaling
- Database connection pooling for efficiency

**Frontend Scaling:**
- CDN for static asset delivery
- Multiple Nginx instances
- Edge caching for global users

#### 8.6.2 Database Scaling

**Read Replicas:**
- Master database for writes
- Replica databases for reads
- Reduces load on primary database

**Sharding:**
- Partition data across multiple databases
- Shard by order date or customer ID
- Complex but enables massive scale

#### 8.6.3 Caching Layer

- Redis cluster for high availability
- Cache frequently accessed data
- Reduce database load significantly

### 8.7 Future Enhancements

#### 8.7.1 Mobile Application
- Native iOS and Android apps
- Push notifications for order updates
- Offline order creation capability
- Mobile payment integration

#### 8.7.2 Payment Integration
- Credit card processing
- Digital wallet support
- Payment status tracking
- Refund management

#### 8.7.3 Real-Time Features
- WebSocket connections for live updates
- Real-time order status notifications
- Live dashboard updates
- Customer-facing order tracking

#### 8.7.4 Advanced Analytics
- Predictive analytics for demand forecasting
- Customer behavior analysis
- Menu item performance analysis
- Seasonal trend identification

#### 8.7.5 Multi-Location Support
- Support for multiple café locations
- Centralized reporting across locations
- Location-specific menu management
- Cross-location inventory management

---

## 9. Conclusion and Future Recommendations

### 9.1 Project Achievements

The Coffee Order Management System successfully implements a comprehensive solution for café order processing and management. The system demonstrates proficiency in:

**Technical Implementation:**
- Modern web application architecture using React and FastAPI
- Relational database design with proper normalization
- RESTful API design following industry best practices
- Containerized deployment using Docker
- Comprehensive test coverage for critical functionality

**Business Functionality:**
- Complete menu management with CRUD operations
- Order creation and management with automatic calculations
- Defined order status workflow with validation
- Business reporting with key performance metrics
- User-friendly interface for café staff

**Software Engineering Practices:**
- Layered architecture promoting separation of concerns
- Type-safe development with TypeScript and Pydantic
- Database migrations for schema versioning
- Error handling and validation at multiple layers
- Documentation and code organization

### 9.2 System Limitations

The current implementation has several limitations that should be acknowledged:

**Functional Limitations:**
- No user authentication or authorization (all users have full access)
- No payment processing integration
- Limited to single café location
- No customer management or loyalty programs
- No inventory management or stock tracking

**Technical Limitations:**
- Monolithic architecture limits independent scaling
- No caching layer (all requests hit database)
- Synchronous processing (no background jobs)
- Limited error recovery mechanisms
- No real-time updates (polling-based)

**Performance Limitations:**
- Database queries not optimized for very large datasets
- No read replicas for scaling reads
- Frontend bundle size could be optimized further
- No CDN for static asset delivery

### 9.3 Future Recommendations

#### 9.3.1 Short-Term Improvements

**Security Enhancements:**
- Implement user authentication (JWT tokens)
- Role-based access control (manager, barista, cashier)
- API rate limiting to prevent abuse
- Input sanitization and XSS protection

**User Experience:**
- Add keyboard shortcuts for common actions
- Implement bulk operations (bulk menu item updates)
- Add order templates for common orders
- Improve mobile responsiveness

**Performance:**
- Implement Redis caching for menu items
- Add database query optimization
- Implement pagination for large datasets
- Add lazy loading for frontend components

#### 9.3.2 Medium-Term Enhancements

**Payment Integration:**
- Integrate payment gateway (Stripe, PayPal)
- Support multiple payment methods
- Payment status tracking
- Refund processing

**Real-Time Features:**
- WebSocket implementation for live updates
- Real-time order status notifications
- Live dashboard for managers
- Customer-facing order tracking page

**Advanced Reporting:**
- Custom date range reports
- Comparative reports (this month vs. last month)
- Export to PDF format
- Scheduled report generation and email delivery

#### 9.3.3 Long-Term Vision

**Microservices Migration:**
- Decompose monolithic backend into services
- Implement service mesh for communication
- Independent deployment and scaling
- Technology diversity across services

**Mobile Applications:**
- Native iOS and Android apps
- Customer-facing mobile app for ordering
- Staff mobile app for order management
- Push notifications for order updates

**Advanced Analytics:**
- Machine learning for demand forecasting
- Customer segmentation and analysis
- Menu item performance optimization
- Predictive inventory management

**Multi-Location Support:**
- Support for franchise or chain operations
- Centralized reporting across locations
- Location-specific configurations
- Cross-location inventory management

### 9.4 Learning Outcomes

This project has provided valuable experience in:

- Full-stack web application development
- Database design and normalization
- RESTful API design and implementation
- Modern frontend frameworks and state management
- Containerization and deployment
- Software testing and quality assurance
- Technical documentation and communication

### 9.5 Final Remarks

The Coffee Order Management System represents a functional and well-architected solution for café order management. While the current implementation focuses on core functionality, the system is designed with extensibility in mind, allowing for future enhancements without major architectural changes.

The use of modern technologies, adherence to best practices, and comprehensive documentation demonstrate understanding of software engineering principles and their practical application. The system serves as a solid foundation for a production-ready application with appropriate enhancements for security, scalability, and advanced features.

---

## 10. References

### 10.1 Technologies and Frameworks

- FastAPI Documentation. (2024). *FastAPI - Modern Python Web Framework*. https://fastapi.tiangolo.com/
- React Documentation. (2024). *React - A JavaScript Library for Building User Interfaces*. https://react.dev/
- PostgreSQL Documentation. (2024). *PostgreSQL: The World's Most Advanced Open Source Relational Database*. https://www.postgresql.org/docs/
- SQLAlchemy Documentation. (2024). *SQLAlchemy - The Python SQL Toolkit and ORM*. https://docs.sqlalchemy.org/
- Docker Documentation. (2024). *Docker - Container Platform*. https://docs.docker.com/

### 10.2 Design Patterns and Best Practices

- Martin, R. C. (2017). *Clean Architecture: A Craftsman's Guide to Software Structure and Design*. Prentice Hall.
- Fowler, M. (2019). *Patterns of Enterprise Application Architecture*. Addison-Wesley Professional.
- Richardson, L. (2013). *RESTful Web APIs*. O'Reilly Media.

### 10.3 Academic Resources

- Silberschatz, A., Galvin, P. B., & Gagne, G. (2018). *Operating System Concepts*. John Wiley & Sons.
- Connolly, T., & Begg, C. (2015). *Database Systems: A Practical Approach to Design, Implementation, and Management*. Pearson.

---

## 11. Originality Statement

I hereby declare that this System Purpose and Design Document (SPDD) and the associated Coffee Order Management System implementation are my own original work. All content in this document has been written by me based on my understanding of the system architecture, design decisions, and implementation details.

I acknowledge that:
- This document represents my own analysis and documentation of the system
- All code implementations were developed as part of this academic project
- External resources and references have been properly cited
- I have not plagiarized content from other sources
- I understand the academic integrity policies of my institution

I take full responsibility for the accuracy and originality of this work.


