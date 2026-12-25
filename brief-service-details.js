(() => {
  const select = document.querySelector('#brief-form select[name="service"]');
  if (!select) return;
  const update = () => {
    const slug = select.options[select.selectedIndex]?.dataset.slug;
    const fallback = new URLSearchParams(location.search).get('service');
    const hints = Array.from(document.querySelectorAll('[data-brief-service]'));
    hints.forEach(hint => {
      hint.hidden = hint.dataset.briefService !== (slug || fallback);
    });
    const container = document.querySelector('.brief-service-hints');
    if (container) container.hidden = !hints.some(hint => !hint.hidden);
  };
  select.addEventListener('change', update);
  update();
})();
