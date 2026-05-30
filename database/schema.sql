-- =========================
-- 1. RESTAURANTS
-- =========================
CREATE TABLE restaurants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(150)
);

-- =========================
-- 2. TABLES
-- =========================
CREATE TABLE tables (
    id SERIAL PRIMARY KEY,
    restaurant_id INT NOT NULL,
    table_number INT NOT NULL,
    capacity INT NOT NULL,

    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    UNIQUE (restaurant_id, table_number)
);

-- =========================
-- 3. USERS (ADMIN + CUSTOMER)
-- =========================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user'))
);

-- =========================
-- 4. RESERVATIONS
-- =========================
CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    table_id INT NOT NULL,
    user_id INT NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'booked',

    FOREIGN KEY (table_id) REFERENCES tables(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (start_time < end_time)
);

-- =========================
-- 5. PREVENT DOUBLE BOOKING (IMPORTANT)
-- =========================
CREATE UNIQUE INDEX no_double_booking
ON reservations (table_id, start_time, end_time);

-- =========================
-- 6. OPTIONAL SEED DATA
-- =========================
INSERT INTO restaurants (name, location)
VALUES
('KING', 'Chennai'),
('SOVEREIGN', 'Mumbai'),
('ELYSIAN', 'Bangalore'),
('AURA', 'Delhi'),
('MIRAGE', 'Pune'),
('ORCHID', 'Hyderabad'),
('NIRVANA', 'Kolkata'),
('HAVEN', 'Goa'),
('OASIS', 'Jaipur'),
('PARADISO', 'Ahmedabad');

INSERT INTO tables (restaurant_id, table_number, capacity)
VALUES
(1, 1, 1),
(1, 2, 2),
(1, 3, 3),
(1, 4, 4),
(1, 5, 5),
(1, 6, 6),
(1, 7, 7),
(1, 8, 8),
(1, 9, 9),
(1, 10, 10),
(1, 11, 1),
(1, 12, 2),
(1, 13, 3),
(1, 14, 4),
(1, 15, 5),
(1, 16, 6),
(1, 17, 7),
(1, 18, 8),
(1, 19, 9),
(1, 20, 10),
(1, 21, 1),
(1, 22, 2),
(1, 23, 3),
(1, 24, 4),
(1, 25, 5),
(1, 26, 6),
(1, 27, 7),
(1, 28, 8),
(1, 29, 9),
(1, 30, 10),
(1, 31, 1),
(1, 32, 2),
(1, 33, 3);

INSERT INTO users (name, email, password, role)
VALUES ('Admin', 'admin@gmail.com', 'admin123', 'admin');

INSERT INTO users (name, email, password)
VALUES ('User1', 'user@gmail.com', 'user123');

-- =========================
-- 7. BACKEND QUERY FOR AVAILABLE TABLES
-- =========================
-- SELECT * FROM tables t
-- WHERE t.id NOT IN (
--     SELECT table_id FROM reservations
--     WHERE NOT (
--         end_time <= $1 OR start_time >= $2
--     )
-- );

-- =========================
-- 8. ADMIN RESERVATIONS QUERY
-- =========================
-- SELECT r.*, u.name AS user_name, t.table_number
-- FROM reservations r
-- JOIN users u ON r.user_id = u.id
-- JOIN tables t ON r.table_id = t.id;

-- =========================
-- 9. USER BOOKINGS QUERY
-- =========================
-- SELECT * FROM reservations
-- WHERE user_id = $1;

