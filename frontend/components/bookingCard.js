function createBookingCard(booking, table, options = {}) {
  const wrapper = document.createElement('article');
  wrapper.className = 'bg-surface-container-high p-6 rounded-3xl border border-outline-variant/20';
  wrapper.innerHTML = `
    <div class="flex justify-between items-start gap-4">
      <div>
        <p class="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">Booking ID ${sanitizeText(booking.id)}</p>
        <h3 class="text-xl font-headline text-on-surface">Table ${sanitizeText(table.table_number)}</h3>
        <p class="text-sm text-on-surface-variant mt-1">${sanitizeText(booking.restaurant_name || 'Restaurant Unknown')}</p>
        <p class="text-sm text-on-surface-variant mt-1">${formatDate(booking.start_time)} • ${formatTime(booking.start_time)} - ${formatTime(booking.end_time)}</p>
      </div>
      <span class="px-3 py-1 border border-primary/30 text-[10px] text-primary uppercase tracking-[0.2em]">${sanitizeText(booking.status)}</span>
    </div>
  `;

  if (options.showActions) {
    const actionHtml = document.createElement('div');
    actionHtml.className = 'mt-6 flex flex-wrap gap-3 items-center';
    actionHtml.innerHTML = `
      <button class="edit-booking-button bg-primary-container text-on-primary-container px-4 py-3 rounded-full text-xs tracking-[0.2em] uppercase font-bold" data-booking-id="${sanitizeText(booking.id)}">Edit</button>
      <button class="delete-booking-button bg-error text-on-error-container px-4 py-3 rounded-full text-xs tracking-[0.2em] uppercase font-bold" data-booking-id="${sanitizeText(booking.id)}">Cancel</button>
    `;
    wrapper.appendChild(actionHtml);
  }

  return wrapper;
}

