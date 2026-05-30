from config.db import query


def login_user(email: str, password: str):
    rows = query(
        "SELECT id, name, email, role FROM users WHERE email = %s AND password = %s",
        (email, password),
    )
    return rows[0] if rows else None


def find_user_by_email(email: str):
    rows = query("SELECT id, name, email, role FROM users WHERE email = %s", (email,))
    return rows[0] if rows else None


def create_user(name: str, email: str, password: str):
    rows = query(
        "INSERT INTO users (name, email, password, role) VALUES (%s, %s, %s, %s) RETURNING id, name, email, role",
        (name, email, password, "user"),
    )
    return rows[0] if rows else None


def get_all_users():
    return query("SELECT id, name, email, role FROM users ORDER BY id ASC")


def delete_user(user_id: int) -> bool:
    rows = query("DELETE FROM users WHERE id = %s RETURNING id", (user_id,))
    return len(rows) > 0
