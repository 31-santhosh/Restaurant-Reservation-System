function createUserCard(user, options = {}) {
  const wrapper = document.createElement('article');
  wrapper.className = 'bg-surface-container-low p-8 border border-outline-variant/20 rounded-3xl';
  wrapper.innerHTML = `
    <div class="mb-4">
      <p class="text-[10px] uppercase tracking-[0.2em] text-primary">User ID ${sanitizeText(user.id)}</p>
      <h3 class="text-2xl font-headline text-on-surface">${sanitizeText(user.name)}</h3>
    </div>
    <div class="grid gap-2 text-sm text-on-surface-variant">
      <p><span class="font-semibold text-on-surface">Email:</span> ${sanitizeText(user.email)}</p>
      <p><span class="font-semibold text-on-surface">Role:</span> ${sanitizeText(user.role)}</p>
    </div>
  `;

  if (options.showDelete) {
    const actions = document.createElement('div');
    actions.className = 'mt-6';
    actions.innerHTML = `
      <button class="delete-user-button bg-error text-on-error-container px-4 py-3 rounded-full text-xs tracking-[0.2em] uppercase font-bold">Remove User</button>
    `;
    wrapper.appendChild(actions);
  }

  return wrapper;
}

