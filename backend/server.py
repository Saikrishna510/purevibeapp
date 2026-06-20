from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------------------- Models ----------------------
class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    size: str
    price: float
    image: str
    description: str
    tagline: str
    stock: int = 100


class CartItem(BaseModel):
    product_id: str
    name: str
    size: str
    price: float
    image: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    mobile: str
    address: str
    items: List[CartItem]
    total: float
    payment_method: str = "COD"  # COD or WHATSAPP
    notes: Optional[str] = ""


class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    mobile: str
    address: str
    items: List[CartItem]
    total: float
    payment_method: str = "COD"
    status: str = "Pending"  # Pending, Processing, Out for Delivery, Delivered, Cancelled
    notes: Optional[str] = ""
    created_at: str = Field(default_factory=now_iso)


class OrderStatusUpdate(BaseModel):
    status: str


class CustomerUpsert(BaseModel):
    name: str
    mobile: str
    address: Optional[str] = ""


class Customer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    mobile: str
    address: Optional[str] = ""
    created_at: str = Field(default_factory=now_iso)


class AdminLogin(BaseModel):
    username: str
    password: str


# ---------------------- Seed Products ----------------------
SEED_PRODUCTS = [
    {
        "id": "p-250ml",
        "name": "PureVibe Mini",
        "size": "250ml",
        "price": 10.0,
        "image": "https://images.pexels.com/photos/31012800/pexels-photo-31012800.jpeg",
        "description": "Perfectly portable. Crystal-clear 250ml premium mineral water — ideal for kids, gym bags, and on-the-go hydration.",
        "tagline": "Pocket-sized purity",
        "stock": 500,
    },
    {
        "id": "p-500ml",
        "name": "PureVibe Classic",
        "size": "500ml",
        "price": 20.0,
        "image": "https://images.pexels.com/photos/31012800/pexels-photo-31012800.jpeg",
        "description": "Our signature 500ml bottle. Triple-filtered, mineral-balanced water in a sleek bottle designed for every day.",
        "tagline": "Everyday essential",
        "stock": 500,
    },
    {
        "id": "p-1l",
        "name": "PureVibe Premium",
        "size": "1L",
        "price": 40.0,
        "image": "https://images.pexels.com/photos/31012800/pexels-photo-31012800.jpeg",
        "description": "A full litre of indulgence. Cinematic taste, balanced minerals, premium glass-look bottle for your home and office.",
        "tagline": "Hydration, elevated",
        "stock": 300,
    },
    {
        "id": "p-20l",
        "name": "PureVibe Jar",
        "size": "20L",
        "price": 80.0,
        "image": "https://images.pexels.com/photos/7262739/pexels-photo-7262739.jpeg",
        "description": "The household favourite. 20L refillable jar delivered to your door — endless hydration for families and offices.",
        "tagline": "Family-sized refreshment",
        "stock": 200,
    },
]


@app.on_event("startup")
async def seed():
    existing = await db.products.count_documents({})
    if existing == 0:
        await db.products.insert_many([dict(p) for p in SEED_PRODUCTS])
    # Ensure admin exists
    admin = await db.admins.find_one({"username": "admin"})
    if not admin:
        await db.admins.insert_one({"username": "admin", "password": "purevibe123"})


# ---------------------- Products ----------------------
@api_router.get("/products", response_model=List[Product])
async def list_products():
    items = await db.products.find({}, {"_id": 0}).to_list(100)
    return [Product(**i) for i in items]


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    item = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not item:
        raise HTTPException(404, "Product not found")
    return Product(**item)


# ---------------------- Customers ----------------------
@api_router.post("/customers", response_model=Customer)
async def upsert_customer(payload: CustomerUpsert):
    existing = await db.customers.find_one({"mobile": payload.mobile}, {"_id": 0})
    if existing:
        update = {"name": payload.name, "address": payload.address or existing.get("address", "")}
        await db.customers.update_one({"mobile": payload.mobile}, {"$set": update})
        existing.update(update)
        return Customer(**existing)
    c = Customer(name=payload.name, mobile=payload.mobile, address=payload.address or "")
    await db.customers.insert_one(c.dict())
    return c


@api_router.get("/customers", response_model=List[Customer])
async def list_customers():
    rows = await db.customers.find({}, {"_id": 0}).to_list(1000)
    return [Customer(**r) for r in rows]


@api_router.get("/customers/{mobile}", response_model=Customer)
async def get_customer(mobile: str):
    row = await db.customers.find_one({"mobile": mobile}, {"_id": 0})
    if not row:
        raise HTTPException(404, "Customer not found")
    return Customer(**row)


# ---------------------- Orders ----------------------
@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    order = Order(**payload.dict())
    await db.orders.insert_one(order.dict())
    # ensure customer exists
    existing = await db.customers.find_one({"mobile": payload.mobile})
    if not existing:
        c = Customer(name=payload.customer_name, mobile=payload.mobile, address=payload.address)
        await db.customers.insert_one(c.dict())
    else:
        await db.customers.update_one(
            {"mobile": payload.mobile},
            {"$set": {"name": payload.customer_name, "address": payload.address}},
        )
    return order


@api_router.get("/orders", response_model=List[Order])
async def list_orders(mobile: Optional[str] = None):
    q = {}
    if mobile:
        q["mobile"] = mobile
    rows = await db.orders.find(q, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [Order(**r) for r in rows]


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    row = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not row:
        raise HTTPException(404, "Order not found")
    return Order(**row)


@api_router.patch("/orders/{order_id}/status", response_model=Order)
async def update_status(order_id: str, payload: OrderStatusUpdate):
    valid = {"Pending", "Processing", "Out for Delivery", "Delivered", "Cancelled"}
    if payload.status not in valid:
        raise HTTPException(400, "Invalid status")
    res = await db.orders.update_one({"id": order_id}, {"$set": {"status": payload.status}})
    if res.matched_count == 0:
        raise HTTPException(404, "Order not found")
    row = await db.orders.find_one({"id": order_id}, {"_id": 0})
    return Order(**row)


# ---------------------- Admin ----------------------
@api_router.post("/admin/login")
async def admin_login(payload: AdminLogin):
    admin = await db.admins.find_one(
        {"username": payload.username, "password": payload.password}, {"_id": 0}
    )
    if not admin:
        raise HTTPException(401, "Invalid credentials")
    return {"ok": True, "username": payload.username}


@api_router.get("/admin/metrics")
async def admin_metrics():
    orders = await db.orders.find({}, {"_id": 0}).to_list(5000)
    total_sales = sum(o.get("total", 0) for o in orders if o.get("status") != "Cancelled")
    delivered = sum(1 for o in orders if o.get("status") == "Delivered")
    pending = sum(
        1 for o in orders if o.get("status") in {"Pending", "Processing", "Out for Delivery"}
    )
    customers = await db.customers.count_documents({})
    return {
        "total_sales": total_sales,
        "total_orders": len(orders),
        "delivered": delivered,
        "pending": pending,
        "customers": customers,
    }


@api_router.get("/")
async def root():
    return {"message": "PureVibe API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
