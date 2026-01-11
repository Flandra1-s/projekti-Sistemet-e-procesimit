
"""
Conceptual data model (high level)

- MenuItem: represents an item on the coffee menu (name, price, availability).
- Order: represents a customer order containing one or more OrderItem rows.
- OrderItem: joins an Order with a specific MenuItem and quantity at a given unit price.
- OrderStatusHistory: records status changes for an Order over time.

Relationships
- MenuItem 1..* OrderItem (a menu item can appear in many order items).
- Order 1..* OrderItem (an order has many order items).
- Order 1..* OrderStatusHistory (an order has a timeline of status changes).
"""

from app.models.menu_item import MenuItem  # noqa: F401
from app.models.order import Order  # noqa: F401
from app.models.order_item import OrderItem  # noqa: F401
from app.models.order_status_history import OrderStatusHistory  # noqa: F401
from app.models.user import User  # noqa: F401
from app.models.user_role import UserRole  # noqa: F401



