import os
import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv

load_dotenv()

PG_HOST = os.getenv("PG_HOST", "localhost")
PG_PORT = int(os.getenv("PG_PORT", 6769))
PG_DATABASE = os.getenv("PG_DATABASE", "restaurant_reservation")
PG_USER = os.getenv("PG_USER", "postgres")
PG_PASSWORD = os.getenv("PG_PASSWORD", "deadsec")


def get_connection(database=PG_DATABASE):
    return psycopg.connect(
        host=PG_HOST,
        port=PG_PORT,
        dbname=database,
        user=PG_USER,
        password=PG_PASSWORD,
        row_factory=dict_row,
    )


def query(sql: str, params=None):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            conn.commit()
            try:
                return cur.fetchall()
            except psycopg.ProgrammingError:
                return []
    finally:
        conn.close()


def _ensure_database_exists():
    conn = get_connection(database="postgres")
    conn.autocommit = True
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT 1 FROM pg_database WHERE datname = %s", (PG_DATABASE,)
            )
            if not cur.fetchone():
                cur.execute(f'CREATE DATABASE "{PG_DATABASE}"')
    finally:
        conn.close()


def init_db():
    _ensure_database_exists()
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS restaurants (
                    id SERIAL PRIMARY KEY,
                    name TEXT NOT NULL,
                    location TEXT
                );
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS tables (
                    id SERIAL PRIMARY KEY,
                    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
                    table_number INTEGER NOT NULL,
                    capacity INTEGER NOT NULL,
                    UNIQUE (restaurant_id, table_number)
                );
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin','user'))
                );
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS reservations (
                    id SERIAL PRIMARY KEY,
                    table_id INTEGER NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    start_time TIMESTAMPTZ NOT NULL,
                    end_time TIMESTAMPTZ NOT NULL,
                    status TEXT NOT NULL DEFAULT 'booked',
                    CHECK (start_time < end_time)
                );
            """)
            cur.execute("""
                CREATE UNIQUE INDEX IF NOT EXISTS no_double_booking
                ON reservations (table_id, start_time, end_time);
            """)

            initial_restaurants = [
                ("KING", "Chennai"), ("SOVEREIGN", "Mumbai"), ("ELYSIAN", "Bangalore"),
                ("AURA", "Delhi"), ("MIRAGE", "Pune"), ("ORCHID", "Hyderabad"),
                ("NIRVANA", "Kolkata"), ("HAVEN", "Goa"), ("OASIS", "Jaipur"),
                ("PARADISO", "Ahmedabad"),
            ]

            cur.execute("SELECT COUNT(*)::int AS count FROM restaurants")
            restaurant_count = cur.fetchone()["count"]

            if restaurant_count < len(initial_restaurants):
                missing = initial_restaurants[restaurant_count:]
                cur.executemany(
                    "INSERT INTO restaurants (name, location) VALUES (%s, %s)",
                    missing,
                )

            effective_count = max(restaurant_count, len(initial_restaurants))

            cur.execute("SELECT COUNT(*)::int AS count FROM tables")
            table_count = cur.fetchone()["count"]

            if table_count < effective_count * 11:
                capacities = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
                for restaurant_id in range(1, effective_count + 1):
                    for number in range(1, 12):
                        capacity = capacities[(number - 1) % len(capacities)]
                        cur.execute(
                            "INSERT INTO tables (restaurant_id, table_number, capacity) "
                            "VALUES (%s, %s, %s) ON CONFLICT DO NOTHING",
                            (restaurant_id, number, capacity),
                        )

            cur.execute("SELECT COUNT(*)::int AS count FROM users")
            user_count = cur.fetchone()["count"]

            if user_count == 0:
                cur.execute(
                    "INSERT INTO users (name, email, password, role) VALUES (%s, %s, %s, %s)",
                    ("Admin", "admin@gmail.com", "admin123", "admin"),
                )
                cur.execute(
                    "INSERT INTO users (name, email, password, role) VALUES (%s, %s, %s, %s)",
                    ("User1", "user@gmail.com", "user123", "user"),
                )

        conn.commit()
    finally:
        conn.close()
