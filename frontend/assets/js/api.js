async function request(path, options = {}) {
  const init = {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    }
  };

  if (options.body) {
    init.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${BASE_URL}${path}`, init);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

function loginUser(email, password) {
  return request('/auth/login', { method: 'POST', body: { email, password } });
}

function registerUser(name, email, password) {
  return request('/auth/register', { method: 'POST', body: { name, email, password } });
}

function getAvailableTables(date, start_time, end_time, party_size, restaurant_id) {
  const query = new URLSearchParams({
    date,
    start_time,
    end_time,
    party_size: String(party_size)
  });
  if (restaurant_id) {
    query.set('restaurant_id', String(restaurant_id));
  }
  return request(`/tables/available?${query.toString()}`);
}

function getRestaurants() {
  return request('/tables/restaurants');
}

function createReservation(table_id, date, start_time, end_time) {
  return request('/user/reservation', {
    method: 'POST',
    body: { table_id, date, start_time, end_time }
  });
}

function getUserBookings() {
  return request('/user/bookings');
}

function getAdminUsers() {
  return request('/admin/users');
}

function deleteUser(userId) {
  return request(`/admin/users/${userId}`, { method: 'DELETE' });
}

function getAdminReservations() {
  return request('/admin/reservations');
}

function getAllTables() {
  return request('/tables');
}

function updateReservation(reservationId, date, start_time, end_time) {
  return request(`/user/reservation/${reservationId}`, {
    method: 'PUT',
    body: { date, start_time, end_time }
  });
}

function deleteReservation(reservationId) {
  return request(`/user/reservation/${reservationId}`, { method: 'DELETE' });
}

