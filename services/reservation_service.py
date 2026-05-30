from config.db import query


def create_reservation(table_id: int, user_id: int, start_time: str, end_time: str):
    from datetime import datetime
    if datetime.fromisoformat(start_time) >= datetime.fromisoformat(end_time):
        raise ValueError("start_time must be before end_time")

    conflict = query(
        """
        SELECT 1 FROM reservations
        WHERE table_id = %s
          AND NOT (end_time <= %s OR start_time >= %s)
        LIMIT 1
        """,
        (table_id, start_time, end_time),
    )
    if conflict:
        raise ValueError("The selected table is already booked for that time window.")

    rows = query(
        """
        INSERT INTO reservations (table_id, user_id, start_time, end_time, status)
        VALUES (%s, %s, %s, %s, 'booked')
        RETURNING *
        """,
        (table_id, user_id, start_time, end_time),
    )
    return rows[0] if rows else None


def get_user_reservations(user_id: int):
    return query(
        """
        SELECT r.id, r.table_id, r.user_id, r.start_time, r.end_time, r.status,
               t.table_number, rest.name AS restaurant_name, rest.location AS restaurant_location
        FROM reservations r
        JOIN tables t ON r.table_id = t.id
        JOIN restaurants rest ON t.restaurant_id = rest.id
        WHERE r.user_id = %s
        ORDER BY r.start_time ASC
        """,
        (user_id,),
    )


def get_reservation_by_id(reservation_id: int):
    rows = query("SELECT * FROM reservations WHERE id = %s", (reservation_id,))
    return rows[0] if rows else None


def update_reservation(reservation_id: int, start_time: str, end_time: str):
    from datetime import datetime
    if datetime.fromisoformat(start_time) >= datetime.fromisoformat(end_time):
        raise ValueError("start_time must be before end_time")

    conflict = query(
        """
        SELECT 1 FROM reservations
        WHERE table_id = (SELECT table_id FROM reservations WHERE id = %s)
          AND id <> %s
          AND NOT (end_time <= %s OR start_time >= %s)
        LIMIT 1
        """,
        (reservation_id, reservation_id, start_time, end_time),
    )
    if conflict:
        raise ValueError("The selected table is already booked for that time window.")

    rows = query(
        "UPDATE reservations SET start_time = %s, end_time = %s WHERE id = %s RETURNING *",
        (start_time, end_time, reservation_id),
    )
    return rows[0] if rows else None


def delete_reservation(reservation_id: int) -> bool:
    rows = query("DELETE FROM reservations WHERE id = %s RETURNING id", (reservation_id,))
    return len(rows) > 0


def get_all_reservations():
    return query(
        """
        SELECT r.id, r.start_time, r.end_time, r.status, u.name AS user_name,
               t.table_number, rest.name AS restaurant_name, rest.location AS restaurant_location
        FROM reservations r
        JOIN users u ON r.user_id = u.id
        JOIN tables t ON r.table_id = t.id
        JOIN restaurants rest ON t.restaurant_id = rest.id
        ORDER BY r.start_time DESC
        """
    )
