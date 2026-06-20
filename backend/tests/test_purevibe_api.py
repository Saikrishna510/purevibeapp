"""PureVibe backend API tests"""
import os
import pytest
import requests

BASE_URL = "https://aqua-delivery-app.preview.emergentagent.com"
API = f"{BASE_URL}/api"

TEST_MOBILE = "+91TEST9999001"
TEST_MOBILE2 = "+91TEST9999002"


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    yield s
    # cleanup
    try:
        from pymongo import MongoClient
        c = MongoClient(os.environ.get("MONGO_URL", "mongodb://localhost:27017"))
        db = c[os.environ.get("DB_NAME", "test_database")]
        db.orders.delete_many({"mobile": {"$in": [TEST_MOBILE, TEST_MOBILE2]}})
        db.customers.delete_many({"mobile": {"$in": [TEST_MOBILE, TEST_MOBILE2]}})
    except Exception:
        pass


# ---------- Products ----------
def test_list_products_seeded(session):
    r = session.get(f"{API}/products", timeout=15)
    assert r.status_code == 200
    data = r.json()
    assert len(data) == 4
    sizes = sorted([p["size"] for p in data])
    assert sizes == ["1L", "20L", "250ml", "500ml"]
    for p in data:
        assert "_id" not in p
        assert p["id"] and p["name"] and p["price"] >= 0


def test_get_product_by_id(session):
    r = session.get(f"{API}/products/p-500ml", timeout=10)
    assert r.status_code == 200
    p = r.json()
    assert p["id"] == "p-500ml"
    assert p["size"] == "500ml"


def test_get_product_404(session):
    r = session.get(f"{API}/products/does-not-exist", timeout=10)
    assert r.status_code == 404


# ---------- Customers ----------
def test_customer_upsert_no_duplicates(session):
    payload = {"name": "TEST_A", "mobile": TEST_MOBILE, "address": "Addr1"}
    r1 = session.post(f"{API}/customers", json=payload, timeout=10)
    assert r1.status_code == 200
    c1 = r1.json()
    assert c1["mobile"] == TEST_MOBILE and c1["name"] == "TEST_A"

    # upsert again with new name
    r2 = session.post(
        f"{API}/customers",
        json={"name": "TEST_A2", "mobile": TEST_MOBILE, "address": "Addr2"},
        timeout=10,
    )
    assert r2.status_code == 200
    c2 = r2.json()
    assert c2["mobile"] == TEST_MOBILE
    assert c2["name"] == "TEST_A2"

    # ensure only one customer with this mobile
    r3 = session.get(f"{API}/customers", timeout=10)
    assert r3.status_code == 200
    matches = [c for c in r3.json() if c["mobile"] == TEST_MOBILE]
    assert len(matches) == 1


# ---------- Orders ----------
@pytest.fixture(scope="module")
def created_order(session):
    items = [{
        "product_id": "p-500ml",
        "name": "PureVibe Classic",
        "size": "500ml",
        "price": 20.0,
        "image": "x",
        "quantity": 2,
    }]
    body = {
        "customer_name": "TEST_Order",
        "mobile": TEST_MOBILE2,
        "address": "TEST Address",
        "items": items,
        "total": 40.0,
        "payment_method": "COD",
        "notes": "",
    }
    r = session.post(f"{API}/orders", json=body, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()


def test_order_creation_persists_and_upserts_customer(session, created_order):
    assert created_order["id"]
    assert created_order["status"] == "Pending"
    assert created_order["total"] == 40.0

    # verify GET orders by mobile filter
    r = session.get(f"{API}/orders", params={"mobile": TEST_MOBILE2}, timeout=10)
    assert r.status_code == 200
    orders = r.json()
    assert any(o["id"] == created_order["id"] for o in orders)
    for o in orders:
        assert o["mobile"] == TEST_MOBILE2

    # verify customer was upserted
    r2 = session.get(f"{API}/customers/{TEST_MOBILE2}", timeout=10)
    assert r2.status_code == 200
    assert r2.json()["name"] == "TEST_Order"


def test_order_status_update_valid(session, created_order):
    oid = created_order["id"]
    r = session.patch(f"{API}/orders/{oid}/status", json={"status": "Processing"}, timeout=10)
    assert r.status_code == 200
    assert r.json()["status"] == "Processing"

    # verify persisted via GET
    r2 = session.get(f"{API}/orders/{oid}", timeout=10)
    assert r2.status_code == 200
    assert r2.json()["status"] == "Processing"


def test_order_status_update_invalid(session, created_order):
    oid = created_order["id"]
    r = session.patch(f"{API}/orders/{oid}/status", json={"status": "BogusStatus"}, timeout=10)
    assert r.status_code == 400


def test_order_status_404(session):
    r = session.patch(f"{API}/orders/nope/status", json={"status": "Delivered"}, timeout=10)
    assert r.status_code == 404


# ---------- Admin ----------
def test_admin_login_success(session):
    r = session.post(
        f"{API}/admin/login", json={"username": "admin", "password": "purevibe123"}, timeout=10
    )
    assert r.status_code == 200
    assert r.json().get("ok") is True


def test_admin_login_fail(session):
    r = session.post(
        f"{API}/admin/login", json={"username": "admin", "password": "wrong"}, timeout=10
    )
    assert r.status_code == 401


def test_admin_metrics(session, created_order):
    r = session.get(f"{API}/admin/metrics", timeout=10)
    assert r.status_code == 200
    m = r.json()
    for k in ["total_sales", "total_orders", "delivered", "pending", "customers"]:
        assert k in m
    assert isinstance(m["total_orders"], int)
    assert m["total_orders"] >= 1
