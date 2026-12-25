(() => {
  if (!window.CREOVATE_AUTH || !document.querySelector('[data-content-text], [data-content-url], [data-content-email]')) return;

  const simpleText = {
    hero_title: ['Professional design, delivered in 24 hours.', 'Good design for your business.'],
    hero_copy: ['Logos, flyers, social posts, business cards and full brand kits for businesses that want to look the part, at prices that make sense.', 'Choose a design service. Tell us what you need. Send your brief on WhatsApp. We will confirm the price and how to pay before we start.'],
    services_heading: ['Clear pricing. Useful deliverables.', 'Choose a service. See the price.'],
    services_intro: ['Naira prices. Full payment before work starts. Delivery by email or Google Drive, in PDF and PNG.', 'Pick a service below to see what you get, the price, and how long it takes. Send us a brief when you are ready.'],
    brief_heading: ['Tell us exactly what you want.', 'Tell us what design you need.'],
    brief_intro: ['Fill in this short brief and it will open in WhatsApp as one clear message. Include the look, wording, colours and references you have in mind so we can understand the job before we reply.', 'Choose a service and fill in this short form. It will open WhatsApp with your details. We will confirm the price and payment there.'],
    portfolio_heading: ['See real designs in our full portfolio.', 'See our work.'],
    portfolio_intro: ['Browse logos, flyers, social posts and brand work in the CREOVATE portfolio.', 'Look through our logos, flyers, social posts, and other designs.'],
    footer_tagline: ['Premium design for businesses that want to look the part.', 'We make clear, useful designs for businesses.']
  };

  const apply = content => {
    const values = content && typeof content === 'object' ? content : {};
    document.querySelectorAll('[data-content-text]').forEach(element => {
      const value = values[element.dataset.contentText];
      if (typeof value === 'string' && value.trim()) {
        const simple = simpleText[element.dataset.contentText];
        element.textContent = element.dataset.contentText === 'hero_title' && ['Good design for your business.','Professional design, delivered in 24 hours.'].includes(value) ? 'DESIGNS THAT MAKE YOUR BUSINESS LOOK THE PART.' : element.dataset.contentText === 'hero_copy' && value === 'Choose a design service. Tell us what you need. Send your brief on WhatsApp. We will confirm the price and how to pay before we start.' ? 'We create professional promotional designs, brand identities and social media graphics that help businesses communicate better, build recognition and attract attention.' : simple?.[0] === value ? simple[1] : value;
      }
    });
    document.querySelectorAll('[data-content-url]').forEach(element => {
      const value = values[element.dataset.contentUrl];
      if (typeof value === 'string' && /^https?:\/\//i.test(value.trim())) element.href = value.trim();
    });
    document.querySelectorAll('[data-content-email]').forEach(element => {
      const value = values.contact_email;
      if (typeof value === 'string' && value.trim()) {
        element.href = `mailto:${value.trim()}`;
        element.textContent = value.trim();
      }
    });
  };

  window.CREOVATE_AUTH.client().from('site_settings').select('*').eq('id', 1).maybeSingle()
    .then(({data}) => apply(data?.content || {}));
})();
