window.addEventListener('load', () => {
  const user = requireAuth(ROLE_USER);
  if (!user) return;

  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    initializeBookingPage(user);
  }

  const bookingsList = document.getElementById('bookings-list');
  if (bookingsList) {
    renderUserBookings();
  }

  const logoutButton = document.getElementById('logout-button');
  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      clearAuth();
      navigateTo('login.html');
    });
  }
});

async function initializeBookingPage() {
  const dateInput = document.getElementById('reservation-date');
  const startInput = document.getElementById('start-time');
  const endInput = document.getElementById('end-time');
  const partyInput = document.getElementById('party-size');
  const restaurantSelect = document.getElementById('restaurant-select');
  const checkButton = document.getElementById('check-availability-button');
  const errorMessage = document.getElementById('availability-error');
  const summary = document.getElementById('reservation-summary');

  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().slice(0, 10);
  }

  if (restaurantSelect) {
    await loadRestaurants(restaurantSelect);
  }

  checkButton.addEventListener('click', async () => {
    if (errorMessage) errorMessage.textContent = '';
    const date = dateInput.value;
    const start = startInput.value;
    const end = endInput.value;
    const partySize = Number(partyInput.value || 1);
    const restaurantId = restaurantSelect ? restaurantSelect.value : undefined;
    const selectedRestaurant = restaurantSelect ? restaurantSelect.options[restaurantSelect.selectedIndex]?.text : 'All restaurants';

    if (!date || !start || !end || partySize < 1) {
      if (errorMessage) errorMessage.textContent = 'Please select date, time and party size';
      return;
    }

    try {
      const response = await getAvailableTables(date, start, end, partySize, restaurantId);
      renderAvailableTables(response.tables, { date, start, end, partySize, restaurant: selectedRestaurant });
      if (summary) {
        summary.textContent = `${date} ${start} - ${end} • ${partySize} guests • ${selectedRestaurant}`;
      }
    } catch (err) {
      if (errorMessage) errorMessage.textContent = err.message;
    }
  });
}

async function loadRestaurants(selectElement) {
  try {
    const response = await getRestaurants();
    const restaurants = response.restaurants || [];
    selectElement.innerHTML = '<option value="">All restaurants</option>';
    restaurants.forEach((restaurant) => {
      const option = document.createElement('option');
      option.value = restaurant.id;
      option.textContent = `${restaurant.name} ${restaurant.location ? '— ' + restaurant.location : ''}`;
      selectElement.appendChild(option);
    });
  } catch (error) {
    selectElement.innerHTML = '<option value="">All restaurants</option>';
  }
}

function renderAvailableTables(tables, bookingRequest) {
  const container = document.getElementById('available-tables');
  const errorMessage = document.getElementById('availability-error');
  if (!container) return;
  container.innerHTML = '';

  if (!tables || tables.length === 0) {
    container.innerHTML = '<p class="text-sm text-on-surface-variant">No tables are available for that window. Try another time or reduce the party size.</p>';
    return;
  }

  tables.forEach((table) => {
    const card = createTableCard(table);
    const button = card.querySelector('button');
    if (button) {
      button.addEventListener('click', async () => {
        try {
          const result = await createReservation(table.id, bookingRequest.date, bookingRequest.start, bookingRequest.end);
          if (errorMessage) errorMessage.textContent = 'Reservation confirmed.';
          renderUserBookings();
          setTimeout(() => {
            if (errorMessage) errorMessage.textContent = '';
          }, 4000);
        } catch (err) {
          if (errorMessage) errorMessage.textContent = err.message;
        }
      });
    }
    container.appendChild(card);
  });
}

async function renderUserBookings() {
  const container = document.getElementById('bookings-list');
  const noBookings = document.getElementById('no-bookings');
  if (!container) return;

  container.innerHTML = '';

  try {
    const response = await getUserBookings();
    const bookings = response.bookings || [];

    if (bookings.length === 0) {
      if (noBookings) noBookings.style.display = 'block';
      return;
    }

    if (noBookings) noBookings.style.display = 'none';

    bookings.forEach((booking) => {
      const card = createBookingCard(booking, { table_number: booking.table_number }, { showActions: true });
      const editButton = card.querySelector('.edit-booking-button');
      const deleteButton = card.querySelector('.delete-booking-button');

      if (editButton) {
        editButton.addEventListener('click', async () => {
          const currentDate = booking.start_time.slice(0, 10);
          const currentStart = booking.start_time.slice(11, 16);
          const currentEnd = booking.end_time.slice(11, 16);
          const newDate = window.prompt('New reservation date (YYYY-MM-DD)', currentDate);
          if (!newDate) return;
          const newStart = window.prompt('New start time (HH:MM)', currentStart);
          if (!newStart) return;
          const newEnd = window.prompt('New end time (HH:MM)', currentEnd);
          if (!newEnd) return;

          try {
            await updateReservation(booking.id, newDate, newStart, newEnd);
            await renderUserBookings();
          } catch (error) {
            window.alert(error.message);
          }
        });
      }

      if (deleteButton) {
        deleteButton.addEventListener('click', async () => {
          const confirmed = window.confirm('Cancel this reservation?');
          if (!confirmed) return;

          try {
            await deleteReservation(booking.id);
            await renderUserBookings();
          } catch (error) {
            window.alert(error.message);
          }
        });
      }

      container.appendChild(card);
    });
  } catch (err) {
    if (noBookings) {
      noBookings.style.display = 'block';
      noBookings.textContent = err.message;
    }
  }
}

