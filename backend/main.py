"""Nail'd by lynn API (FastAPI + PostgreSQL). Also serves the frontend and uploaded photos."""
import base64, hmac, json, os, time, uuid
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from typing import Optional
from urllib import error, request

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE = Path(__file__).parent


def _load_env_file():
    """Load backend/.env so the app works whether or not uvicorn is started with --env-file."""
    p = BASE / ".env"
    if not p.exists():
        return
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


_load_env_file()

DB_URL = os.environ.get("DATABASE_URL", "postgresql://pauline:pauline@localhost:5432/pauline")
ADMIN_PIN = os.environ.get("ADMIN_PIN", "change-this-pin")
# Safaricom Daraja (Lipa Na M-Pesa / STK Push). Set these in .env to enable in-app M-Pesa payments.
DAR_ENV = os.environ.get("DAR_ENV", "sandbox")  # sandbox | production
DAR_KEY = os.environ.get("DAR_CONSUMER_KEY", "")
DAR_SECRET = os.environ.get("DAR_CONSUMER_SECRET", "")
DAR_PASSKEY = os.environ.get("DAR_PASSKEY", "")
UPLOADS = BASE / "uploads"
UPLOADS.mkdir(exist_ok=True)

app = FastAPI(title="Nail'd by lynn API")


@contextmanager
def db():
    with psycopg.connect(DB_URL, row_factory=dict_row) as c:  # commits on success, rolls back on error
        yield c


def admin(x_admin_pin: str = Header("")):
    if not hmac.compare_digest(x_admin_pin.encode(), ADMIN_PIN.encode()):
        raise HTTPException(401, "Wrong PIN")


def save_image(v: Optional[str]) -> Optional[str]:
    """Turns a base64 data URL from the browser into a file under /uploads and returns its URL."""
    if v and v.startswith("data:image"):
        if len(v) > 4_000_000:
            raise HTTPException(413, "Photo is too large")
        name = f"{uuid.uuid4().hex}.jpg"
        (UPLOADS / name).write_bytes(base64.b64decode(v.split(",", 1)[1]))
        return f"/uploads/{name}"
    return v


class Service(BaseModel):
    id: int; title: str; cat: str = "Nail Art"; price: int = 0; mins: int = 60
    c: int = 0; active: bool = True; img: Optional[str] = None

class Product(BaseModel):
    id: int; name: str; cat: str = "Nails"; price: int = 0; sale: int = 0
    stock: int = 0; c: int = 0; img: Optional[str] = None

class BookingIn(BaseModel):
    name: str; phone: str; sid: Optional[int] = None; title: str = "Booking"
    custom: bool = False; date: str; time: str; imgs: list[str] = []; notes: str = ""

class BookingAdmin(BaseModel):
    id: int; status: str; price: int = 0

class OrderAdmin(BaseModel):
    id: int; paid: str

class Line(BaseModel):
    id: int; q: int

class OrderIn(BaseModel):
    name: str; phone: str; notes: str = ""; items: list[Line]

class ReviewIn(BaseModel):
    name: str; rating: int = 5; text: str = ""; imgs: list[str] = []

class State(BaseModel):
    wa: str
    pay: str = ""
    paytype: str = "M-Pesa Till Number"
    siteurl: str = ""
    services: list[Service] = []; products: list[Product] = []
    bookings: list[BookingAdmin] = []; orders: list[OrderAdmin] = []
    blocked: list[str] = []; blockedSlots: list[str] = []


BOOKINGS = ("SELECT id,name,phone,sid,title,custom,to_char(date,'YYYY-MM-DD') AS date,time,"
            "price,status,imgs,notes FROM bookings")


DAR_BASE = "https://sandbox.safaricom.co.ke" if DAR_ENV == "sandbox" else "https://api.safaricom.co.ke"


def mpesa_phone(p: str) -> str:
    d = "".join(ch for ch in str(p) if ch.isdigit())
    if d.startswith("0"):
        d = "254" + d[1:]
    elif d.startswith("+254"):
        d = d[1:]
    elif len(d) == 9:
        d = "254" + d
    return d


def mpesa_configured(c) -> bool:
    pay = c.execute("SELECT value FROM settings WHERE key='pay'").fetchone()
    site = c.execute("SELECT value FROM settings WHERE key='siteurl'").fetchone()
    return bool(DAR_KEY and DAR_SECRET and DAR_PASSKEY and pay and pay["value"] and site and site["value"])


def mpesa_token() -> str:
    req = request.Request(
        f"{DAR_BASE}/oauth/v1/generate?grant_type=client_credentials",
        headers={"Authorization": "Basic " + base64.b64encode(f"{DAR_KEY}:{DAR_SECRET}".encode()).decode()},
    )
    with request.urlopen(req, timeout=20) as r:
        return json.load(r)["access_token"]


def mpesa_stk(shortcode: str, tx_type: str, phone: str, amount: int, ref: str, desc: str, callback: str) -> dict:
    ts = datetime.now().strftime("%Y%m%d%H%M%S")
    password = base64.b64encode(f"{shortcode}{DAR_PASSKEY}{ts}".encode()).decode()
    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": ts,
        "TransactionType": tx_type,
        "Amount": int(amount),
        "PartyA": phone,
        "PartyB": shortcode,
        "PhoneNumber": phone,
        "CallBackURL": callback,
        "AccountReference": ref,
        "TransactionDesc": desc,
    }
    req = request.Request(
        f"{DAR_BASE}/mpesa/stkpush/v1/processrequest",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + mpesa_token()},
        method="POST",
    )
    with request.urlopen(req, timeout=30) as r:
        return json.load(r)


def state(c, full: bool) -> dict:
    wa = c.execute("SELECT value FROM settings WHERE key='wa'").fetchone()
    pay = c.execute("SELECT value FROM settings WHERE key='pay'").fetchone()
    paytype = c.execute("SELECT value FROM settings WHERE key='paytype'").fetchone()
    siteurl = c.execute("SELECT value FROM settings WHERE key='siteurl'").fetchone()
    s = {
        "wa": wa["value"] if wa else "",
        "pay": pay["value"] if pay else "",
        "paytype": paytype["value"] if paytype else "M-Pesa Till Number",
        "siteurl": siteurl["value"] if siteurl else "",
        "services": c.execute("SELECT * FROM services ORDER BY id").fetchall(),
        "products": c.execute("SELECT * FROM products ORDER BY id").fetchall(),
        "blocked": [r["d"] for r in c.execute("SELECT to_char(date,'YYYY-MM-DD') AS d FROM blocked_days ORDER BY date")],
        "blockedSlots": [f"{r['d']}|{r['t']}" for r in c.execute(
            "SELECT to_char(date,'YYYY-MM-DD') AS d, time AS t FROM blocked_slots ORDER BY date, time")],
        "gallery": c.execute("SELECT id,img,title,bookmarked FROM gallery ORDER BY bookmarked DESC, id DESC").fetchall(),
        "reviews": c.execute("SELECT id,name,rating,text,imgs FROM reviews ORDER BY id DESC").fetchall(),
    }
    s["mpesaReady"] = mpesa_configured(c)
    if full:
        s["bookings"] = c.execute(BOOKINGS + " ORDER BY id DESC").fetchall()
        s["orders"] = c.execute("SELECT id,name,phone,items,total,notes,paid FROM orders ORDER BY id DESC").fetchall()
    else:  # customers only learn which slots are taken, never who booked them
        s["services"] = [x for x in s["services"] if x["active"]]
        s["bookings"] = c.execute("SELECT to_char(date,'YYYY-MM-DD') AS date, time FROM bookings WHERE status<>'Cancelled'").fetchall()
        s["orders"] = []
    return s


# ---------- public ----------
@app.get("/api/public")
def public():
    with db() as c:
        return state(c, False)


@app.post("/api/bookings")
def create_booking(b: BookingIn):
    try:
        with db() as c:
            if (c.execute("SELECT 1 FROM blocked_days WHERE date=%s", (b.date,)).fetchone()
                    or c.execute("SELECT 1 FROM blocked_slots WHERE date=%s AND time=%s", (b.date, b.time)).fetchone()):
                raise HTTPException(409, "The salon is closed at that time. Please pick another slot.")
            title, price = b.title, 0
            if b.sid and not b.custom:  # price always comes from the database, not the browser
                sv = c.execute("SELECT title,price FROM services WHERE id=%s", (b.sid,)).fetchone()
                if sv:
                    title, price = sv["title"], sv["price"]
            imgs = [save_image(i) for i in b.imgs[:3]]
            r = c.execute(
                "INSERT INTO bookings(name,phone,sid,title,custom,date,time,price,imgs,notes) "
                "VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id",
                (b.name.strip(), b.phone.strip(), b.sid, title, b.custom, b.date, b.time, price, Jsonb(imgs), b.notes)).fetchone()
            if b.custom:  # store uploaded inspiration in the public gallery (skip gallery picks already stored)
                for url in imgs:
                    if url.startswith("/uploads/"):
                        c.execute("INSERT INTO gallery(img,title) VALUES(%s,%s)", (url, (b.notes.strip()[:60] or "Custom design")))
            return {"id": r["id"]}
    except psycopg.errors.UniqueViolation:
        raise HTTPException(409, "That time was just taken. Please pick another slot.")


@app.post("/api/orders")
def create_order(o: OrderIn):
    if not o.items:
        raise HTTPException(400, "Cart is empty")
    with db() as c:
        lines, total = [], 0
        for ln in o.items:
            p = c.execute("SELECT name,price,sale,stock FROM products WHERE id=%s FOR UPDATE", (ln.id,)).fetchone()
            if not p or ln.q < 1 or p["stock"] < ln.q:
                raise HTTPException(409, f"Not enough stock for {p['name'] if p else 'that item'}")
            c.execute("UPDATE products SET stock=stock-%s WHERE id=%s", (ln.q, ln.id))
            total += (p["sale"] or p["price"]) * ln.q
            lines.append(f"{p['name']} x{ln.q}")
        r = c.execute("INSERT INTO orders(name,phone,items,total,notes) VALUES(%s,%s,%s,%s,%s) RETURNING id",
                      (o.name.strip(), o.phone.strip(), Jsonb(lines), total, o.notes)).fetchone()
        return {"id": r["id"], "items": lines, "total": total}


@app.post("/api/reviews")
def create_review(r: ReviewIn):
    imgs = [save_image(i) for i in r.imgs[:3]]
    with db() as c:
        c.execute(
            "INSERT INTO reviews(name,rating,text,imgs) VALUES(%s,%s,%s,%s)",
            (r.name.strip() or "A happy client", max(1, min(5, r.rating)), r.text.strip(), Jsonb(imgs)),
        )
    return {"ok": True}


@app.get("/api/deposit/{bid}")
def deposit(bid: int):
    with db() as c:
        b = c.execute("SELECT title,price,status FROM bookings WHERE id=%s", (bid,)).fetchone()
        if not b:
            raise HTTPException(404, "Booking not found")
        pay = c.execute("SELECT value FROM settings WHERE key='pay'").fetchone()
        paytype = c.execute("SELECT value FROM settings WHERE key='paytype'").fetchone()
        total = b["price"] or 0
        return {
            "id": bid,
            "title": b["title"],
            "status": b["status"],
            "total": total,
            "deposit": round(total * 0.2),
            "pay": pay["value"] if pay else "",
            "paytype": paytype["value"] if paytype else "M-Pesa Till Number",
            "mpesaReady": mpesa_configured(c),
        }


@app.get("/api/booking/{bid}")
def booking_summary(bid: int):
    with db() as c:
        b = c.execute(
            "SELECT id,name,title,custom,to_char(date,'YYYY-MM-DD') AS date,time,price,status,imgs,notes,sid "
            "FROM bookings WHERE id=%s",
            (bid,),
        ).fetchone()
        if not b:
            raise HTTPException(404, "Booking not found")
        img = b["imgs"][0] if b["imgs"] else None
        if not img and b["sid"]:
            sv = c.execute("SELECT img FROM services WHERE id=%s", (b["sid"],)).fetchone()
            img = sv["img"] if sv else None
        return {
            "id": b["id"], "name": b["name"], "title": b["title"], "custom": b["custom"],
            "date": b["date"], "time": b["time"], "price": b["price"], "status": b["status"],
            "imgs": b["imgs"], "notes": b["notes"], "img": img,
        }


class StkIn(BaseModel):
    booking_id: int
    phone: str


@app.post("/api/stkpush")
def stkpush(s: StkIn):
    with db() as c:
        b = c.execute("SELECT title,price,status FROM bookings WHERE id=%s", (s.booking_id,)).fetchone()
        if not b:
            raise HTTPException(404, "Booking not found")
        if b["status"] == "Cancelled":
            raise HTTPException(400, "This booking is cancelled")
        amount = round((b["price"] or 0) * 0.2)
        if amount <= 0:
            raise HTTPException(400, "Deposit amount is not set yet. Please wait for the salon quote.")
        if not mpesa_configured(c):
            raise HTTPException(400, "Online M-Pesa is not configured yet. Please pay manually to the till.")
        pay = c.execute("SELECT value FROM settings WHERE key='pay'").fetchone()
        site = c.execute("SELECT value FROM settings WHERE key='siteurl'").fetchone()
        ptype = c.execute("SELECT value FROM settings WHERE key='paytype'").fetchone()
        shortcode = pay["value"].strip()
        ptype = (ptype["value"] if ptype else "M-Pesa Till Number").lower()
        tx_type = "CustomerPayBillOnline" if "paybill" in ptype else "CustomerBuyGoodsOnline"
        phone = mpesa_phone(s.phone)
        if not phone.startswith("254") or len(phone) != 12:
            raise HTTPException(400, "Enter a valid Safaricom number, e.g. 0712 345 678")
        callback = site["value"].rstrip("/") + "/api/mpesa/callback"
        try:
            resp = mpesa_stk(shortcode, tx_type, phone, amount, f"DEP{s.booking_id}",
                             f"Deposit for booking #{s.booking_id}", callback)
        except error.HTTPError as e:
            raise HTTPException(502, f"M-Pesa request failed ({e.code}). Please try again.")
        except Exception:
            raise HTTPException(502, "Could not reach M-Pesa. Please try again or pay manually.")
        r = c.execute(
            "INSERT INTO payments(booking_id,phone,amount,checkout_request_id,merchant_request_id,status) "
            "VALUES(%s,%s,%s,%s,%s,'Pending') RETURNING id",
            (s.booking_id, phone, amount, resp.get("CheckoutRequestID", ""), resp.get("MerchantRequestID", "")),
        ).fetchone()
        return {"payment_id": r["id"], "checkout_request_id": resp.get("CheckoutRequestID", "")}


@app.post("/api/mpesa/callback")
async def mpesa_callback(payload: dict):
    cb = (payload or {}).get("Body", {}).get("stkCallback", {})
    cid = cb.get("CheckoutRequestID", "")
    code = cb.get("ResultCode")
    if cid:
        with db() as c:
            row = c.execute("SELECT booking_id FROM payments WHERE checkout_request_id=%s", (cid,)).fetchone()
            c.execute(
                "UPDATE payments SET status=%s, result_code=%s, result_desc=%s WHERE checkout_request_id=%s",
                ("Paid" if code == 0 else "Failed", code, cb.get("ResultDesc", ""), cid),
            )
            if code == 0 and row and row["booking_id"]:
                c.execute("UPDATE bookings SET status='Confirmed' WHERE id=%s AND status='Pending'", (row["booking_id"],))
    return {"ResultCode": 0, "ResultDesc": "Accepted"}


@app.get("/api/mpesa/status/{pid}")
def mpesa_status(pid: int):
    with db() as c:
        p = c.execute("SELECT id,status,result_desc,amount FROM payments WHERE id=%s", (pid,)).fetchone()
        if not p:
            raise HTTPException(404, "Payment not found")
        return p


# ---------- owner (X-Admin-Pin header) ----------
@app.get("/api/admin/state", dependencies=[Depends(admin)])
def admin_get():
    with db() as c:
        return state(c, True)


@app.put("/api/admin/state", dependencies=[Depends(admin)])
def admin_put(s: State):
    with db() as c:
        c.execute("INSERT INTO settings(key,value) VALUES('wa',%s) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value", (s.wa,))
        c.execute("INSERT INTO settings(key,value) VALUES('pay',%s) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value", (s.pay,))
        c.execute("INSERT INTO settings(key,value) VALUES('paytype',%s) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value", (s.paytype,))
        c.execute("INSERT INTO settings(key,value) VALUES('siteurl',%s) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value", (s.siteurl,))
        for x in s.services:
            c.execute(
                "INSERT INTO services(id,title,cat,price,mins,c,active,img) VALUES(%s,%s,%s,%s,%s,%s,%s,%s) "
                "ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,cat=EXCLUDED.cat,price=EXCLUDED.price,"
                "mins=EXCLUDED.mins,c=EXCLUDED.c,active=EXCLUDED.active,img=EXCLUDED.img",
                (x.id, x.title, x.cat, x.price, x.mins, x.c, x.active, save_image(x.img)))
        for x in s.products:
            c.execute(
                "INSERT INTO products(id,name,cat,price,sale,stock,c,img) VALUES(%s,%s,%s,%s,%s,%s,%s,%s) "
                "ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,cat=EXCLUDED.cat,price=EXCLUDED.price,"
                "sale=EXCLUDED.sale,stock=EXCLUDED.stock,c=EXCLUDED.c,img=EXCLUDED.img",
                (x.id, x.name, x.cat, x.price, x.sale, x.stock, x.c, save_image(x.img)))
        # the admin state is authoritative: drop anything the owner removed
        c.execute("DELETE FROM services WHERE id <> ALL(%s::bigint[])", ([x.id for x in s.services],))
        c.execute("DELETE FROM products WHERE id <> ALL(%s::bigint[])", ([x.id for x in s.products],))
        for b in s.bookings:
            c.execute("UPDATE bookings SET status=%s, price=%s WHERE id=%s", (b.status, b.price, b.id))
        for o in s.orders:
            c.execute("UPDATE orders SET paid=%s WHERE id=%s", (o.paid, o.id))
        c.execute("DELETE FROM blocked_days")
        c.execute("DELETE FROM blocked_slots")
        for d in s.blocked:
            c.execute("INSERT INTO blocked_days(date) VALUES(%s) ON CONFLICT DO NOTHING", (d,))
        for k in s.blockedSlots:
            d, t = k.split("|")
            c.execute("INSERT INTO blocked_slots(date,time) VALUES(%s,%s) ON CONFLICT DO NOTHING", (d, t))
        return state(c, True)


class GalleryEdit(BaseModel):
    title: Optional[str] = None
    bookmarked: Optional[bool] = None


@app.patch("/api/admin/gallery/{gid}", dependencies=[Depends(admin)])
def edit_gallery(gid: int, g: GalleryEdit):
    with db() as c:
        fields, params = [], []
        if g.title is not None:
            fields.append("title=%s")
            params.append(g.title)
        if g.bookmarked is not None:
            fields.append("bookmarked=%s")
            params.append(g.bookmarked)
        if fields:
            params.append(gid)
            c.execute(f"UPDATE gallery SET {', '.join(fields)} WHERE id=%s", params)
    return {"ok": True}


@app.delete("/api/admin/gallery/{gid}", dependencies=[Depends(admin)])
def delete_gallery(gid: int):
    with db() as c:
        c.execute("DELETE FROM gallery WHERE id=%s", (gid,))
    return {"ok": True}


# ---------- static files (keep last) ----------
app.mount("/uploads", StaticFiles(directory=UPLOADS), name="uploads")
DIST = BASE.parent / "frontend" / "dist"
if DIST.exists():  # production build served by FastAPI; dev uses the Vite server on :5173
    app.mount("/", StaticFiles(directory=DIST, html=True), name="site")
