(async () => {
  const auth = window.CREOVATE_AUTH;
  const access = await auth.requireAdmin();
  if (!access) return;

  const db = auth.client();
  const escape = auth.escapeHtml;
  const formatDate = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString('en-NG');
  };
  const formatMoney = value => `₦${Number(value || 0).toLocaleString('en-NG')}`;
  const setStatus = (selector, text, error = false) => {
    const node = document.querySelector(selector);
    if (!node) return;
    node.textContent = text;
    node.classList.toggle('is-error', error);
  };
  const contentDefaults = {
    hero_title: 'Good design for your business.',
    hero_copy: 'Choose a design service. Tell us what you need. Send your brief on WhatsApp. We will confirm the price and how to pay before we start.',
    services_heading: 'Choose a service. See the price.',
    services_intro: 'Pick a service below to see what you get, the price, and how long it takes. Send us a brief when you are ready.',
    brief_heading: 'Tell us what design you need.',
    brief_intro: 'Choose a service and fill in this short form. It will open WhatsApp with your details. We will confirm the price and payment there.',
    portfolio_heading: 'See our work.',
    portfolio_intro: 'Look through our logos, flyers, social posts, and other designs.',
    footer_tagline: 'We make clear, useful designs for businesses.',
    whatsapp_url: 'https://wa.me/2348084002972',
    portfolio_url: 'https://creovate-designhub.pages.dev/portfolio.html',
    facebook_url: 'https://web.facebook.com/creovatehq7',
    youtube_url: 'https://www.youtube.com/@creovatedigitalspace',
    x_url: 'https://x.com/creovate123',
    instagram_url: 'https://instagram.com/creovatehq',
    contact_email: 'olanitealabij2023@gmail.com'
  };
  const oldContentDefaults = {
    hero_title: 'Professional design, delivered in 24 hours.',
    hero_copy: 'Logos, flyers, social posts, business cards and full brand kits for businesses that want to look the part, at prices that make sense.',
    services_heading: 'Clear pricing. Useful deliverables.',
    services_intro: 'Naira prices. Full payment before work starts. Delivery by email or Google Drive, in PDF and PNG.',
    brief_heading: 'Tell us exactly what you want.',
    brief_intro: 'Fill in this short brief and it will open in WhatsApp as one clear message. Include the look, wording, colours and references you have in mind so we can understand the job before we reply.',
    portfolio_heading: 'See real designs in our full portfolio.',
    portfolio_intro: 'Browse logos, flyers, social posts and brand work in the CREOVATE portfolio.',
    footer_tagline: 'Premium design for businesses that want to look the part.'
  };

  const [{data: settings}, {data: services, error: servicesError}] = await Promise.all([
    db.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    db.from('services').select('*').order('name')
  ]);
  if (settings) {
    const savedContent = settings.content && typeof settings.content === 'object' ? settings.content : {};
    document.querySelectorAll('[data-content-field]').forEach(field => {
      const key = field.dataset.contentField;
      const savedValue = savedContent[key];
      field.value = savedValue === oldContentDefaults[key] ? contentDefaults[key] : (savedValue ?? contentDefaults[key] ?? '');
    });
  }
  const editor = document.querySelector('#services-editor');
  if (servicesError) {
    setStatus('#services-status', servicesError.message, true);
  } else if (editor) {
    editor.innerHTML = (services || []).map(item => `<fieldset class="service-editor" data-slug="${escape(item.slug)}"><legend>${escape(item.name)}</legend><label>Public price (NGN)<input data-field="launch_price" type="number" min="0" value="${Number(item.launch_price)}" required></label><label>Delivery time<input data-field="delivery_time" type="text" value="${escape(item.delivery_time)}"></label><label class="check-row">Rush available<input data-field="rush_enabled" type="checkbox" ${item.rush_enabled ? 'checked' : ''}></label><label>Description<textarea data-field="description" rows="2">${escape(item.description)}</textarea></label></fieldset>`).join('');
  }

  document.querySelector('#save-services')?.addEventListener('click', async () => {
    const updates = Array.from(document.querySelectorAll('.service-editor')).map(serviceEditor => {
      const read = field => serviceEditor.querySelector(`[data-field="${field}"]`);
      return db.from('services').update({
        name: read('name').value.trim(),
        launch_price: Number(read('launch_price').value),
        standard_price: Number(read('launch_price').value),
        delivery_time: read('delivery_time').value,
        rush_enabled: read('rush_enabled').checked,
        description: read('description').value,
        updated_at: new Date().toISOString()
      }).eq('slug', serviceEditor.dataset.slug);
    });
    const results = await Promise.all(updates);
    const error = results.find(result => result.error)?.error;
    setStatus('#services-status', error ? error.message : 'Service settings saved.', Boolean(error));
  });

  document.querySelector('#content-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const content = {};
    document.querySelectorAll('[data-content-field]').forEach(field => {
      content[field.dataset.contentField] = field.value.trim();
    });
    const result = await db.from('site_settings').update({content, updated_at: new Date().toISOString()}).eq('id', 1);
    setStatus('#content-status', result.error ? `${result.error.message} If content is missing, run phase-5-admin-content-password-migration.sql first.` : 'Website content saved. Refresh the public website to see it.', Boolean(result.error));
  });

  const visitSummary = document.querySelector('#visit-summary');
  const refreshVisits = async () => {
    if (!visitSummary) return;
    visitSummary.textContent = 'Loading page views…';
    try {
      const {data: sessionData} = await db.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error('Please log in again to see page views.');
      const response = await fetch('/api/admin/monitoring?view=visits', {headers:{authorization:'Bearer '+token},cache:'no-store'});
      const body = await response.json();
      if (!response.ok || !body.visits) throw new Error('Page views could not be loaded. Try again later.');
      const n = value => Number(value || 0).toLocaleString('en-NG');
      visitSummary.innerHTML = '<p><strong>Today</strong> · '+n(body.visits.today)+' page views</p><p><strong>Last 7 days</strong> · '+n(body.visits.week)+' page views</p><p><strong>Last 30 days</strong> · '+n(body.visits.month)+' page views</p>';
    } catch (error) { visitSummary.textContent = error.message; }
  };
  document.querySelector('#refresh-visits')?.addEventListener('click', refreshVisits);
  refreshVisits();

  const renderOrders = (box, orders, error, emptyText = 'No saved orders yet.') => {
    if (!box) return;
    if (error) box.innerHTML = `<p class="form-status is-error">${escape(error.message)}</p>`;
    else if (!orders?.length) box.innerHTML = `<p>${emptyText}</p>`;
    else box.innerHTML = orders.map(order => `<article class="order-card"><strong>${escape(order.service_name)}</strong><span>${formatMoney(order.price)}${order.rush ? ' · Rush' : ''}</span><small>${formatDate(order.created_at)} · ${escape(order.status || 'new')} · Payment: ${escape(order.payment_status || 'pending')} · ${escape(order.brief?.name || '')}</small></article>`).join('');
  };
  let recentOrders = [];
  let monitoringError = null;
  try {
    const {data: sessionData} = await db.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) throw new Error('Your administrator session has expired. Log in again.');
    const response = await fetch('/api/admin/monitoring', {headers: {authorization: 'Bearer ' + token}, cache: 'no-store'});
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Recent orders could not load.');
    recentOrders = body.orders || [];
  } catch (error) {
    monitoringError = error;
  }
  renderOrders(document.querySelector('#admin-orders'), recentOrders, monitoringError, 'No saved orders yet.');

    const userSelect = document.querySelector('#admin-user-select');
  const passwordSelect = document.querySelector('#password-user-select');
  const userSummary = document.querySelector('#admin-user-summary');
  const userOrders = document.querySelector('#admin-user-orders');
  const {data: profiles, error: profilesError} = await db.from('profiles').select('id,email,created_at,role').order('created_at', {ascending: false});
  if (profilesError) {
    if (userSelect) userSelect.innerHTML = '<option value="">Could not load customer accounts</option>';
    if (passwordSelect) passwordSelect.innerHTML = '<option value="">Could not load customer accounts</option>';
    if (userSummary) userSummary.textContent = profilesError.message;
  } else {
    const profileOptions = (profiles || []).map(profile => `<option value="${escape(profile.id)}">${escape(profile.email || 'No email')} · joined ${escape(formatDate(profile.created_at))}</option>`).join('');
    if (userSelect) {
      userSelect.innerHTML = '<option value="">Choose a customer account</option>' + profileOptions;
      userSelect.addEventListener('change', async () => {
      const userId = userSelect.value;
      if (!userId) {
        userSummary.textContent = '';
        userOrders.innerHTML = '<p>Choose a customer to view their saved activity.</p>';
        return;
      }
      const profile = profiles.find(item => item.id === userId);
      userSummary.textContent = `${profile?.email || 'Customer'} · account created ${formatDate(profile?.created_at)}${profile?.role === 'admin' ? ' · owner/admin account' : ''}`;
      userOrders.innerHTML = '<p>Loading this customer’s orders…</p>';
      const orders = await db.from('orders').select('service_name,price,rush,status,payment_status,created_at,brief').eq('user_id', userId).order('created_at', {ascending: false});
      renderOrders(userOrders, orders.data, orders.error, 'This customer has no saved orders.');
      });
    }
    if (passwordSelect) {
      const customers = (profiles || []).filter(profile => profile.role !== 'admin');
      passwordSelect.innerHTML = '<option value="">Choose a customer account</option>' + customers.map(profile => `<option value="${escape(profile.id)}">${escape(profile.email || 'No email')} · joined ${escape(formatDate(profile.created_at))}</option>`).join('');
    }
  }

  document.querySelector('#user-password-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const userId = passwordSelect?.value;
    if (!userId) { setStatus('#password-status', 'Choose a customer account first.', true); return; }
    setStatus('#password-status', 'Sending the customer a secure reset link…');
    try {
      const {data: sessionData} = await db.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error('Your administrator session has expired. Log in again.');
      const response = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: {'content-type': 'application/json', authorization: `Bearer ${token}`},
        body: JSON.stringify({user_id: userId})
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || 'Password reset failed.');
      setStatus('#password-status', body.message || 'The reset email was sent.');
    } catch (error) {
      setStatus('#password-status', error.message, true);
    }
  });

  const portfolioForm = document.querySelector('#portfolio-upload-form');
  const portfolioList = document.querySelector('#portfolio-admin-list');
  const portfolioPlaceholder = 'portfolio/placeholder.svg';
  const portfolioRequest = async (method = 'GET', payload, itemId) => {
    const {data: sessionData} = await db.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) throw new Error('Your administrator session has expired. Log in again.');
    const url = itemId ? `/api/admin/portfolio/${encodeURIComponent(itemId)}` : '/api/admin/portfolio';
    const response = await fetch(url, {
      method,
      headers: {authorization: `Bearer ${token}`, ...(payload ? {'content-type': 'application/json'} : {})},
      ...(payload ? {body: JSON.stringify(payload)} : {}),
      cache: 'no-store'
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Portfolio request failed.');
    return body;
  };
  const loadPortfolioItems = async () => {
    if (!portfolioList) return;
    portfolioList.innerHTML = '<p>Loading uploaded portfolio pieces…</p>';
    try {
      const {items = []} = await portfolioRequest();
      portfolioList.innerHTML = items.length ? items.map(item => `<article class="portfolio-admin-item" data-portfolio-item-id="${escape(item.id)}"><img src="${escape(item.image_url || portfolioPlaceholder)}" alt=""><div><form class="portfolio-title-form" data-portfolio-title-form><label>Piece name<input data-portfolio-title type="text" maxlength="100" required value="${escape(item.title)}"></label><div class="portfolio-admin-actions"><button class="button button-dark" type="submit">Save name</button><button class="portfolio-admin-delete" type="button" data-delete-portfolio>Delete piece</button></div><span class="portfolio-item-status" role="status" aria-live="polite"></span></form><span>${escape(item.category || 'Other')}</span><small>${item.published ? 'Published' : 'Hidden'} · ${escape(formatDate(item.created_at))}</small></div></article>`).join('') : '<p>No uploaded portfolio pieces yet.</p>';
    } catch (error) {
      portfolioList.innerHTML = `<p class="form-status is-error">${escape(error.message || 'Could not load portfolio pieces.')}</p>`;
    }
  };
  portfolioList?.addEventListener('submit', async event => {
    const form = event.target.closest('[data-portfolio-title-form]');
    if (!form) return;
    event.preventDefault();
    const card = form.closest('[data-portfolio-item-id]');
    const itemId = card?.dataset.portfolioItemId;
    const titleInput = form.querySelector('[data-portfolio-title]');
    const status = form.querySelector('.portfolio-item-status');
    const button = form.querySelector('button[type="submit"]');
    const title = titleInput?.value.trim() || '';
    if (!itemId || !title) { if (status) status.textContent = 'Enter a name first.'; return; }
    if (button) button.disabled = true;
    if (status) { status.textContent = 'Saving name…'; status.classList.remove('is-error'); }
    try {
      await portfolioRequest('PATCH', {title}, itemId);
      if (status) status.textContent = 'Name saved.';
    } catch (error) {
      if (status) { status.textContent = error.message || 'Name could not be saved.'; status.classList.add('is-error'); }
    } finally {
      if (button) button.disabled = false;
    }
  });
  portfolioList?.addEventListener('click', async event => {
    const button = event.target.closest('[data-delete-portfolio]');
    if (!button) return;
    const card = button.closest('[data-portfolio-item-id]');
    const itemId = card?.dataset.portfolioItemId;
    const title = card?.querySelector('[data-portfolio-title]')?.value.trim() || 'this piece';
    if (!itemId || !window.confirm(`Delete “${title}” from the public portfolio? This cannot be undone.`)) return;
    button.disabled = true;
    try {
      await portfolioRequest('DELETE', undefined, itemId);
      card.remove();
      setStatus('#portfolio-upload-status', `Deleted “${title}” from the portfolio.`);
      if (!portfolioList.querySelector('[data-portfolio-item-id]')) portfolioList.innerHTML = '<p>No uploaded portfolio pieces yet.</p>';
    } catch (error) {
      button.disabled = false;
      setStatus('#portfolio-upload-status', error.message || 'Portfolio piece could not be deleted.', true);
    }
  });
  portfolioForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const title = document.querySelector('#portfolio-title')?.value.trim() || '';
    const category = document.querySelector('#portfolio-category')?.value || 'Other';
    const file = document.querySelector('#portfolio-image')?.files?.[0];
    if (!title || !file) { setStatus('#portfolio-upload-status', 'Add a title and choose an image first.', true); return; }
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) { setStatus('#portfolio-upload-status', 'Use a JPG, PNG or WebP image.', true); return; }
    if (file.size > 10 * 1024 * 1024) { setStatus('#portfolio-upload-status', 'That image is larger than 10 MB. Choose a smaller file.', true); return; }
    const submitButton = portfolioForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    setStatus('#portfolio-upload-status', 'Compressing the image for the portfolio…');
    try {
      if (!window.createImageBitmap) throw new Error('This browser cannot compress the image. Try the latest Chrome or Edge.');
      const bitmap = await createImageBitmap(file);
      let width = Math.min(bitmap.width, 1800);
      let height = Math.round(bitmap.height * (width / bitmap.width));
      let blob;
      for (let attempt = 0; attempt < 9; attempt++) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width));
        canvas.height = Math.max(1, Math.round(height));
        const context = canvas.getContext('2d', {alpha: true});
        if (!context) throw new Error('Could not prepare this image in the browser.');
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', Math.max(.5, .84 - attempt * .05)));
        if (blob && blob.size <= 600 * 1024) break;
        width *= .82;
        height *= .82;
      }
      bitmap.close?.();
      if (!blob || blob.size > 600 * 1024) throw new Error('This image is too detailed to fit the free database limit after compression. Choose a smaller image.');
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read the compressed image.'));
        reader.readAsDataURL(blob);
      });
      if (dataUrl.length > 850_000) throw new Error('The compressed image is still too large. Choose a smaller image.');
      setStatus('#portfolio-upload-status', 'Saving and publishing…');
      await portfolioRequest('POST', {title, category, image_data: dataUrl});
      portfolioForm.reset();
      setStatus('#portfolio-upload-status', 'Published. It is now visible on the public portfolio.');
      await loadPortfolioItems();
    } catch (error) {
      setStatus('#portfolio-upload-status', error.message || 'Portfolio upload failed.', true);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
  loadPortfolioItems();
})();
