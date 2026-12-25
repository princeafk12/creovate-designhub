(() => {
  const form = document.querySelector('#brief-form');
  const select = form?.elements.namedItem('service');
  const container = document.querySelector('#service-specific');
  if (!form || !select || !container) return;
  const fields = {
    logo: [['industry','Business industry',true],['tagline','Tagline, if any'],['colours','Preferred colours']],
    flyer: [['headline','Promotional headline',true],['size','Preferred size',true],['contact_details','Contact details to show']],
    'social-post': [['platform','Social platform',true],['size','Dimensions, if known'],['contact_details','Contact details to show']],
    'social-pack': [['platform','Social platform',true],['themes','Themes and text for the 10 posts',true],['size','Dimensions, if known']],
    'business-card': [['position','Name and position for the card',true],['card_phone','Phone number for the card',true],['address','Business address, if needed'],['social_handles','Social media handles'],['qr_link','QR code link, if needed']],
    'brand-kit': [['industry','Business industry',true],['audience','Target audience',true],['personality','Brand personality and visual preferences']]
  };
  const labels = Object.fromEntries(Object.values(fields).flat().map(([key,label]) => [key,label]));
  window.CREOVATE_BRIEF_FIELDS = labels;
  const update = () => {
    const slug = select.options[select.selectedIndex]?.dataset.slug;
    const active = fields[slug] || [];
    window.CREOVATE_BRIEF_FIELDS = Object.fromEntries(active.map(([key,label]) => [key,label]));
    container.hidden = !active.length;
    container.querySelectorAll('[data-specific-field]').forEach(label => {
      const field = active.find(([key]) => key === label.dataset.specificField);
      const enabled = Boolean(field);
      label.hidden = !enabled;
      const input = label.querySelector('input,textarea');
      input.disabled = !enabled;
      input.required = Boolean(field?.[2]);
      label.firstChild.textContent = (field?.[1] || labels[label.dataset.specificField]) + (field?.[2] ? ' *' : '');
    });
    const hints = [...document.querySelectorAll('[data-brief-service]')];
    hints.forEach(hint => { hint.hidden = hint.dataset.briefService !== slug; });
    const hintBox = document.querySelector('.brief-service-hints');
    if (hintBox) hintBox.hidden = !hints.some(hint => !hint.hidden);
    form.dispatchEvent(new Event('input', {bubbles:true}));
  };
  const all = new Map();
  Object.values(fields).flat().forEach(([key,label]) => all.set(key,label));
  const grid = container.querySelector('.form-grid');
  all.forEach((label,key) => {
    const node = document.createElement('label');
    node.className = 'form-field';
    node.dataset.specificField = key;
    node.hidden = true;
    const input = document.createElement('input');
    input.name = 'specific_' + key;
    input.type = 'text';
    input.required = false;
    input.disabled = true;
    input.maxLength = 500;
    node.append(document.createTextNode(label), input);
    grid.append(node);
  });
  select.addEventListener('change', update);
  update();
})();
