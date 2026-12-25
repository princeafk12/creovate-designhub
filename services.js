(() => {
  const cards = Array.from(document.querySelectorAll('.service-card'));
  if (!cards.length) return;

  const formatNaira = value => `₦${Number(value).toLocaleString('en-NG')}`;
  const rushPrices = {'social-pack': 31850, 'brand-kit': 54600};

  const render = services => {
    cards.forEach(card => {
      const link = card.querySelector('[data-service-slug]');
      const item = services.find(service => service.slug === link?.dataset.serviceSlug);
      if (!item) return;

      const price = card.querySelector('.price');
      if (price) price.textContent = formatNaira(item.launch_price);
      const delivery = card.querySelector('.meta');
      if (delivery && item.delivery_time) delivery.textContent = `Delivery: ${item.delivery_time}`;
      const description = card.querySelector('.service-description');
      const originalDescriptions = {"logo":"One clean, custom logo from your brief.","flyer":"A single-page promo for an event, sale or announcement.","social-post":"One designed graphic sized for your platform.","social-pack":"Ten matching posts in one consistent style.","business-card":"A professional card to print or share digitally.","brand-kit":"A complete visual identity for your business."};
      if (description && item.description && item.description !== originalDescriptions[item.slug]) description.textContent = item.description;
      const title = card.querySelector('h3');
      if (title && item.name) title.textContent = item.name;

      const rush = card.querySelector('.rush');
      if (rush && item.rush_enabled && rushPrices[item.slug]) {
        rush.innerHTML = `Fast delivery price: ${formatNaira(rushPrices[item.slug])} <span>(ask us to confirm the time)</span>`;
      } else if (rush) rush.remove();
    });
  };

  const load = async () => {
    if (!window.CREOVATE_AUTH) return;
    try {
      const {data} = await window.CREOVATE_AUTH.client().from('services').select('*').order('name');
      if (data?.length) render(data.map(window.CREOVATE_PRICES.normalize));
    } catch {
      // Keep the published prices if public service data is unavailable.
    }
  };

  load();
})();
