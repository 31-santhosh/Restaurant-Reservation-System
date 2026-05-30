function createTableCard(table) {
  const wrapper = document.createElement('article');
  wrapper.className = 'bg-surface border border-outline-variant/20 rounded-3xl p-6 flex items-center justify-between gap-4';
  wrapper.innerHTML = `
    <div>
      <p class="text-sm uppercase tracking-[0.2em] text-on-surface-variant">Table ${sanitizeText(table.table_number)}</p>
      <h3 class="text-2xl font-headline text-on-surface">Capacity ${sanitizeText(table.capacity)}</h3>
      <p class="text-xs text-on-surface-variant mt-2">Restaurant: ${sanitizeText(table.restaurant_name || table.restaurant_id)}</p>
    </div>
    <button class="bg-primary-container text-on-primary-container px-6 py-3 text-xs tracking-[0.2em] uppercase font-bold">RESERVE</button>
  `;
  return wrapper;
}

