from config.db import query


def get_all_tables():
    return query(
        """
        SELECT t.id, t.restaurant_id, t.table_number, t.capacity,
               r.name AS restaurant_name, r.location AS restaurant_location
        FROM tables t
        JOIN restaurants r ON t.restaurant_id = r.id
        ORDER BY r.name, t.table_number ASC
        """
    )


def get_available_tables(date: str, start_time: str, end_time: str, party_size: int, restaurant_id=None):
    start = f"{date}T{start_time}:00"
    end = f"{date}T{end_time}:00"
    params = [party_size]
    restaurant_filter = ""

    if restaurant_id:
        restaurant_filter = "AND t.restaurant_id = %s"
        params.append(int(restaurant_id))

    params.extend([start, end])

    return query(
        f"""
        SELECT t.id, t.restaurant_id, t.table_number, t.capacity,
               r.name AS restaurant_name, r.location AS restaurant_location
        FROM tables t
        JOIN restaurants r ON t.restaurant_id = r.id
        WHERE t.capacity >= %s
          {restaurant_filter}
          AND t.id NOT IN (
            SELECT table_id FROM reservations
            WHERE NOT (end_time <= %s OR start_time >= %s)
          )
        ORDER BY r.name, t.table_number ASC
        """,
        params,
    )


def get_restaurants():
    return query("SELECT id, name, location FROM restaurants ORDER BY name ASC")
