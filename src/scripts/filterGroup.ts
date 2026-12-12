export function initFilterGroup(
  sectionSelector: string,
  onFilter: (filterId: string) => void
): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>(`${sectionSelector} [data-filter]`);
  if (buttons.length === 0) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      onFilter(filter);
    });
  });
}
