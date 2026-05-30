function createNavbar(items) {
  const nav = document.createElement('nav');
  nav.className = 'flex gap-4 items-center';
  items.forEach((item) => {
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.label;
    link.className = 'text-on-surface/70 hover:text-primary transition-colors text-xs tracking-[0.15em]';
    nav.appendChild(link);
  });
  return nav;
}

