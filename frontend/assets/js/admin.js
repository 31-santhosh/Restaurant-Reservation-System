window.addEventListener('load', () => {
  const admin = requireAuth(ROLE_ADMIN);
  if (!admin) return;

  const logoutButton = document.getElementById('logout-button');
  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      clearAuth();
      navigateTo('login.html');
    });
  }

  if (document.getElementById('total-users')) {
    renderAdminDashboard();
  }

  if (document.getElementById('users-list')) {
    renderAdminUsers();
  }

  if (document.getElementById('reservations-table-body')) {
    renderAdminReservations();
  }
});

async function renderAdminDashboard() {
  try {
    const [usersResponse, reservationsResponse, tablesResponse] = await Promise.all([
      getAdminUsers(),
      getAdminReservations(),
      getAllTables()
    ]);

    const users = usersResponse.users || [];
    const reservations = reservationsResponse.reservations || [];
    const tables = tablesResponse.tables || [];

    document.getElementById('total-users').textContent = users.length;
    document.getElementById('total-reservations').textContent = reservations.length;
    document.getElementById('total-tables').textContent = tables.length;
    document.getElementById('today-bookings').textContent = reservations.filter((reservation) => {
      return reservation.start_time.slice(0, 10) === new Date().toISOString().slice(0, 10);
    }).length;

    renderRecentReservations(reservations.slice(0, 4));
  } catch (err) {
    console.error(err);
  }
}

function renderRecentReservations(reservations) {
  const body = document.getElementById('recent-reservations');
  if (!body) return;

  body.innerHTML = reservations
    .map((reservation) => {
      return `
        <tr class="hover:bg-surface-container-lowest transition-colors group">
          <td class="py-6 px-4">
            <span class="block font-semibold text-on-surface group-hover:text-primary transition-colors">${sanitizeText(reservation.user_name)}</span>
            <span class="text-[10px] text-on-surface-variant uppercase tracking-widest">Table ${sanitizeText(reservation.table_number)}</span>
          </td>
          <td class="py-6 px-4 text-on-surface-variant italic">${formatDateTime(reservation.start_time)}</td>
          <td class="py-6 px-4 text-on-surface font-headline">${formatTime(reservation.start_time)}</td>
          <td class="py-6 px-4 text-right">
            <span class="px-3 py-1 border border-primary/30 text-[10px] text-primary tracking-widest uppercase">${sanitizeText(reservation.status)}</span>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function renderAdminUsers() {
  const list = document.getElementById('users-list');
  if (!list) return;
  list.innerHTML = '';

  try {
    const response = await getAdminUsers();
    const users = response.users || [];
    const currentAdmin = getStoredUser();

    users.forEach((user) => {
      if (typeof createUserCard === 'function') {
        const card = createUserCard(user, { showDelete: currentAdmin && currentAdmin.id !== user.id });
        const deleteButton = card.querySelector('.delete-user-button');

        if (deleteButton) {
          deleteButton.addEventListener('click', async () => {
            const confirmDelete = window.confirm(`Remove ${user.name} and all their reservations?`);
            if (!confirmDelete) return;

            try {
              await deleteUser(user.id);
              await renderAdminUsers();
            } catch (error) {
              window.alert(error.message);
            }
          });
        }

        list.appendChild(card);
      } else {
        const fallback = document.createElement('div');
        fallback.className = 'bg-surface-container-low p-8 border border-outline-variant/20 rounded-3xl';
        fallback.innerHTML = `<p>${sanitizeText(user.name)} (${sanitizeText(user.email)})</p>`;
        list.appendChild(fallback);
      }
    });
  } catch (err) {
    list.innerHTML = `<p class="text-error">${sanitizeText(err.message)}</p>`;
  }
}

async function renderAdminReservations() {
  const tbody = document.getElementById('reservations-table-body');
  if (!tbody) return;

  try {
    const response = await getAdminReservations();
    const reservations = response.reservations || [];

    tbody.innerHTML = reservations
      .map((reservation) => {
        return `
          <tr class="hover:bg-surface-container-lowest transition-colors">
            <td class="py-4 px-4">${sanitizeText(reservation.user_name)}</td>
            <td class="py-4 px-4">${sanitizeText(reservation.table_number)}</td>
            <td class="py-4 px-4">${sanitizeText(reservation.restaurant_name)}</td>
            <td class="py-4 px-4">${formatDateTime(reservation.start_time)}</td>
            <td class="py-4 px-4">${formatDateTime(reservation.end_time)}</td>
            <td class="py-4 px-4">${sanitizeText(reservation.status)}</td>
          </tr>
        `;
      })
      .join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-6 px-4 text-error">${sanitizeText(err.message)}</td></tr>`;
  }
}

