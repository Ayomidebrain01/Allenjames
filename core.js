// ═══════════════════════════════════════════════════════════════════
//  CORE.JS — Realty Core Library
//  Drop into any client project. Configure via agent.config.js only.
//  Version 1.0
// ═══════════════════════════════════════════════════════════════════

const Core = (() => {

  // ── Require AGENT config ──
  if (typeof AGENT === 'undefined') {
    console.error('Core.js: AGENT config not found. Make sure agent.config.js is loaded before core.js.');
  }

  const cfg = typeof AGENT !== 'undefined' ? AGENT : {};

  // ═══════════════════════════════════════════════
  //  THEME — Apply brand colors from config
  // ═══════════════════════════════════════════════
  function applyTheme() {
    const c = cfg.colors || {};
    const root = document.documentElement;
    if (c.primary)      root.style.setProperty('--gold',       c.primary);
    if (c.primaryLight) root.style.setProperty('--gold-light', c.primaryLight);
    if (c.primaryPale)  root.style.setProperty('--gold-pale',  c.primaryPale);
    if (c.dark)         root.style.setProperty('--dark',       c.dark);
    if (c.charcoal)     root.style.setProperty('--charcoal',   c.charcoal);
  }

  // ═══════════════════════════════════════════════
  //  BRAND — Populate agent name, photo, links
  // ═══════════════════════════════════════════════
  function applyBrand() {
    // Page title
    if (cfg.seo?.siteTitle) document.title = cfg.seo.siteTitle;

    // Agent name placeholders
    document.querySelectorAll('[data-agent-name]').forEach(el => el.textContent = cfg.name || '');
    document.querySelectorAll('[data-agent-firstname]').forEach(el => el.textContent = cfg.firstName || '');
    document.querySelectorAll('[data-agent-bio]').forEach(el => el.textContent = cfg.bio || '');
    document.querySelectorAll('[data-agent-tagline]').forEach(el => el.textContent = cfg.tagline || '');
    document.querySelectorAll('[data-agent-phone]').forEach(el => el.textContent = formatPhone(cfg.phone));
    document.querySelectorAll('[data-agent-email]').forEach(el => el.textContent = cfg.email || '');
    document.querySelectorAll('[data-agent-license]').forEach(el => el.textContent = cfg.legal?.licenseDisplay || cfg.licenseNumber || '');
    document.querySelectorAll('[data-agent-experience]').forEach(el => el.textContent = cfg.yearsExperience || '');
    document.querySelectorAll('[data-agent-sold]').forEach(el => el.textContent = cfg.homesSold || '');
    document.querySelectorAll('[data-agent-brokerage]').forEach(el => el.textContent = cfg.legal?.brokerage || '');
    document.querySelectorAll('[data-agent-markets]').forEach(el => el.textContent = (cfg.markets || []).join(' & '));
    document.querySelectorAll('[data-agent-languages]').forEach(el => el.textContent = (cfg.languages || []).join(', '));

    // Photos
    document.querySelectorAll('[data-agent-photo]').forEach(el => {
      el.src = cfg.photo || '';
      el.alt = cfg.name || 'Agent';
    });

    // Logo
    document.querySelectorAll('[data-agent-logo]').forEach(el => {
      if (cfg.logo) { el.src = cfg.logo; el.style.display = 'block'; }
      else el.style.display = 'none';
    });

    // Links
    document.querySelectorAll('[data-agent-calendly]').forEach(el => el.href = cfg.calendly || '#');
    document.querySelectorAll('[data-agent-phone-link]').forEach(el => el.href = `tel:${cfg.phone}`);
    document.querySelectorAll('[data-agent-sms-link]').forEach(el => el.href = `sms:${cfg.phone}`);
    document.querySelectorAll('[data-agent-whatsapp]').forEach(el => el.href = `https://wa.me/${cfg.whatsapp}`);
    document.querySelectorAll('[data-agent-email-link]').forEach(el => el.href = `mailto:${cfg.email}`);
    document.querySelectorAll('[data-agent-booking-label]').forEach(el => el.textContent = cfg.bookingLabel || 'Book Consultation');

    // Social
    const s = cfg.social || {};
    document.querySelectorAll('[data-social-instagram]').forEach(el => {
      el.href = s.instagram ? `https://instagram.com/${s.instagram}` : '#';
      if (!s.instagram) el.style.display = 'none';
    });
    document.querySelectorAll('[data-social-facebook]').forEach(el => {
      el.href = s.facebook || '#';
      if (!s.facebook) el.style.display = 'none';
    });
    document.querySelectorAll('[data-social-tiktok]').forEach(el => {
      el.href = s.tiktok ? `https://tiktok.com/@${s.tiktok}` : '#';
      if (!s.tiktok) el.style.display = 'none';
    });
    document.querySelectorAll('[data-social-youtube]').forEach(el => {
      el.href = s.youtube || '#';
      if (!s.youtube) el.style.display = 'none';
    });
    document.querySelectorAll('[data-social-linkedin]').forEach(el => {
      el.href = s.linkedin || '#';
      if (!s.linkedin) el.style.display = 'none';
    });

    // Feature-based visibility
    const f = cfg.features || {};
    if (!f.whatsappButton) document.querySelectorAll('[data-feature-whatsapp]').forEach(el => el.style.display = 'none');
    if (!f.mortgageCalculator) document.querySelectorAll('[data-feature-mortgage]').forEach(el => el.style.display = 'none');
    if (!f.rentals) document.querySelectorAll('[data-feature-rentals]').forEach(el => el.style.display = 'none');
    if (!f.shareButton) document.querySelectorAll('[data-feature-share]').forEach(el => el.style.display = 'none');
    if (!f.backToTop) document.querySelectorAll('#backTop').forEach(el => el.style.display = 'none');

    // Markets filter buttons
    document.querySelectorAll('[data-markets-list]').forEach(el => {
      el.innerHTML = (cfg.markets || []).map(m =>
        `<button class="filter-btn" onclick="Core.filterByMarket('${m}', this)">${m}</button>`
      ).join('');
    });
  }

  // ═══════════════════════════════════════════════
  //  DATABASE — GitHub via Vercel API
  // ═══════════════════════════════════════════════
  const API = {
    base: () => (cfg.vercelUrl || '') + '/api',

    async getFile(type, adminMode = false) {
      const url = `${this.base()}/${type}${adminMode ? '?admin=1' : ''}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to load ${type} (${res.status})`);
      if (adminMode) {
        const json = await res.json();
        const data = JSON.parse(atob(json.content.replace(/\n/g, '')));
        return { data, sha: json.sha };
      }
      return res.json();
    },

    async saveFile(type, data, sha, message) {
      const content = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2))));
      const res = await fetch(`${this.base()}/${type}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, content, sha })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || `Save failed (${res.status})`);
      }
      return res.json();
    },

    async postItem(type, item) {
      const res = await fetch(`${this.base()}/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (!res.ok) throw new Error(`Failed to save ${type}`);
      return res.json();
    }
  };

  // Properties shorthand
  let _sha = null;

  const db = {
    async getAll() {
      const { data, sha } = await API.getFile('properties', true);
      _sha = sha;
      return data;
    },
    async save(props, message = 'Update properties') {
      return API.saveFile('properties', props, _sha, message);
    },
    async insert(prop) {
      const props = await this.getAll();
      props.push(prop);
      const res = await this.save(props, 'Add property');
      _sha = res.content?.sha || _sha;
      return res;
    },
    async update(id, prop) {
      const props = await this.getAll();
      const idx = props.findIndex(p => p.id === id);
      if (idx > -1) props[idx] = prop; else props.push(prop);
      const res = await this.save(props, 'Update property');
      _sha = res.content?.sha || _sha;
      return res;
    },
    async remove(id) {
      const props = await this.getAll();
      const res = await this.save(props.filter(p => p.id !== id), 'Delete property');
      _sha = res.content?.sha || _sha;
      return res;
    }
  };

  // ═══════════════════════════════════════════════
  //  PUBLIC LISTINGS — Load + render
  // ═══════════════════════════════════════════════
  let _allProps = [];
  const CDN = () => `https://raw.githubusercontent.com/${cfg.github?.user}/${cfg.github?.repo}/main/properties.json`;

  async function loadProperties() {
    try {
      const res = await fetch(CDN() + '?t=' + Date.now());
      if (!res.ok) throw new Error();
      const data = await res.json();
      _allProps = (Array.isArray(data) ? data : []).sort((a, b) => b.id - a.id);
      return _allProps;
    } catch(e) {
      console.error('Core: Failed to load properties', e);
      return [];
    }
  }

  function isNew(id) {
    return (Date.now() - id) < 86400000;
  }

  function formatPhone(p) {
    if (!p) return '';
    const d = p.replace(/\D/g, '');
    if (d.length === 10) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;
    return p;
  }

  function soldOverlay(prop) {
    if (!cfg.features?.soldBadge) return '';
    if (prop.soldStatus === 'Sold') return '<div class="core-sold-overlay"><div class="core-sold-banner">Sold</div></div>';
    if (prop.soldStatus === 'Rented') return '<div class="core-sold-overlay"><div class="core-rented-banner">Rented</div></div>';
    return '';
  }

  function newBadge(prop) {
    if (!cfg.features?.newBadge) return '';
    if (prop.soldStatus) return '';
    if (isNew(prop.id)) return '<div class="core-new-badge">✦ New</div>';
    return '';
  }

  // Render listings into a container — you provide the card HTML template
  async function renderListings(selector, cardTemplateFn, options = {}) {
    const container = document.querySelector(selector);
    if (!container) return;
    container.innerHTML = '<div class="core-loading">Loading listings...</div>';
    const props = await loadProperties();
    let filtered = props;
    if (options.limit) filtered = filtered.slice(0, options.limit);
    if (options.market) filtered = filtered.filter(p => p.market === options.market);
    if (!filtered.length) {
      container.innerHTML = options.emptyHTML || '<div class="core-empty">No listings available.</div>';
      return;
    }
    container.innerHTML = filtered.map(p => cardTemplateFn(p, { soldOverlay: soldOverlay(p), newBadge: newBadge(p) })).join('');
    // Intersection observer for reveal animations
    const obs = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    }), { threshold: 0.08 });
    container.querySelectorAll('.reveal').forEach(el => obs.observe(el));
  }

  // Filter listings already rendered
  function filterByMarket(market, btn) {
    document.querySelectorAll('[data-filter-btn]').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.querySelectorAll('[data-prop-market]').forEach(el => {
      el.style.display = (market === 'all' || el.dataset.propMarket === market) ? '' : 'none';
    });
  }

  // ═══════════════════════════════════════════════
  //  PROPERTY PAGE — Load single property
  // ═══════════════════════════════════════════════
  async function loadProperty() {
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id) return null;
    const props = await loadProperties();
    return props.find(p => String(p.id) === String(id)) || null;
  }

  // Track property view
  function trackView(propId) {
    try {
      const v = JSON.parse(localStorage.getItem('core_views') || '{}');
      v[propId] = (v[propId] || 0) + 1;
      localStorage.setItem('core_views', JSON.stringify(v));
    } catch(e) {}
  }

  // Submit enquiry from property page
  async function submitEnquiry(name, email, message, propId, propAddress) {
    return API.postItem('enquiries', { name, email, message, propId, propAddress });
  }

  // ═══════════════════════════════════════════════
  //  SHARE BUTTON
  // ═══════════════════════════════════════════════
  function initShareButton(selector = '[data-share-btn]') {
    if (!cfg.features?.shareButton) return;
    document.querySelectorAll(selector).forEach(btn => {
      btn.addEventListener('click', () => {
        const url = window.location.href;
        if (navigator.share) {
          navigator.share({ title: document.title, url });
        } else {
          navigator.clipboard.writeText(url).then(() => showToast('✓ Link copied to clipboard'));
        }
      });
    });
  }

  // ═══════════════════════════════════════════════
  //  BACK TO TOP
  // ═══════════════════════════════════════════════
  function initBackToTop(selector = '#backTop') {
    if (!cfg.features?.backToTop) return;
    const btn = document.querySelector(selector);
    if (!btn) return;
    window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400));
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ═══════════════════════════════════════════════
  //  LEAD CAPTURE POPUP
  // ═══════════════════════════════════════════════
  function initLeadPopup() {
    if (!cfg.features?.leadPopup) return;
    const LEAD_KEY = 'core_lead_seen';
    if (localStorage.getItem(LEAD_KEY)) return;

    const lp = cfg.leadPopup || {};
    const delay = (lp.delaySeconds || 8) * 1000;

    // Inject popup HTML
    const popup = document.createElement('div');
    popup.innerHTML = `
      <div class="core-lead-overlay" id="coreLeadOverlay"></div>
      <div class="core-lead-popup" id="coreLeadPopup">
        <button class="core-lead-close" id="coreLeadClose">✕</button>
        <div id="coreLeadForm">
          <div class="core-lead-eyebrow">Stay in the Loop</div>
          <div class="core-lead-title">${lp.title || 'Be First to See New Listings'}</div>
          <div class="core-lead-sub">${lp.subtitle || 'Get notified when new homes drop.'}</div>
          <input class="core-lead-input" id="coreLeadName" placeholder="Your Name" type="text">
          <input class="core-lead-input" id="coreLeadEmail" placeholder="Your Email Address" type="email">
          <button class="core-lead-btn" id="coreLeadSubmit">${lp.buttonText || 'Notify Me'}</button>
          <div class="core-lead-skip" id="coreLeadSkip">No thanks, I'll check back manually</div>
        </div>
        <div class="core-lead-success" id="coreLeadSuccess" style="display:none">
          <div style="font-size:2.5rem;margin-bottom:12px">🎉</div>
          <div style="font-size:0.95rem;color:white;font-weight:500;margin-bottom:6px">You're on the list!</div>
          <div style="font-size:0.78rem;color:rgba(255,255,255,0.45)">We'll reach out as soon as a new listing drops.</div>
        </div>
      </div>`;
    document.body.appendChild(popup);

    function open() {
      document.getElementById('coreLeadOverlay').classList.add('show');
      document.getElementById('coreLeadPopup').classList.add('show');
    }
    function close() {
      document.getElementById('coreLeadOverlay').classList.remove('show');
      document.getElementById('coreLeadPopup').classList.remove('show');
      localStorage.setItem(LEAD_KEY, 'dismissed');
    }

    document.getElementById('coreLeadOverlay').addEventListener('click', close);
    document.getElementById('coreLeadClose').addEventListener('click', close);
    document.getElementById('coreLeadSkip').addEventListener('click', close);
    document.getElementById('coreLeadSubmit').addEventListener('click', async () => {
      const name  = document.getElementById('coreLeadName').value.trim();
      const email = document.getElementById('coreLeadEmail').value.trim();
      if (!email) { document.getElementById('coreLeadEmail').focus(); return; }
      try {
        await API.postItem('leads', { name, email, page: window.location.pathname });
      } catch(e) {}
      localStorage.setItem(LEAD_KEY, 'subscribed');
      document.getElementById('coreLeadForm').style.display = 'none';
      document.getElementById('coreLeadSuccess').style.display = 'block';
      setTimeout(close, 3000);
    });

    setTimeout(open, delay);
  }

  // ═══════════════════════════════════════════════
  //  MORTGAGE CALCULATOR
  // ═══════════════════════════════════════════════
  function initMortgageCalculator(selector = '#mortgageCalc') {
    if (!cfg.features?.mortgageCalculator) return;
    const el = document.querySelector(selector);
    if (!el) return;
    el.innerHTML = `
      <div class="core-calc">
        <div class="core-calc-title">Mortgage Estimator</div>
        <div class="core-calc-row">
          <label>Home Price</label>
          <input type="number" id="calcPrice" placeholder="350000">
        </div>
        <div class="core-calc-row">
          <label>Down Payment (%)</label>
          <input type="number" id="calcDown" placeholder="10" min="0" max="100">
        </div>
        <div class="core-calc-row">
          <label>Interest Rate (%)</label>
          <input type="number" id="calcRate" placeholder="7.0" step="0.1">
        </div>
        <div class="core-calc-row">
          <label>Loan Term (years)</label>
          <select id="calcTerm">
            <option value="30">30 years</option>
            <option value="20">20 years</option>
            <option value="15">15 years</option>
          </select>
        </div>
        <button onclick="Core.calcMortgage()" class="core-calc-btn">Calculate</button>
        <div id="calcResult" class="core-calc-result" style="display:none"></div>
      </div>`;
  }

  function calcMortgage() {
    const price = parseFloat(document.getElementById('calcPrice').value);
    const down  = parseFloat(document.getElementById('calcDown').value) / 100;
    const rate  = parseFloat(document.getElementById('calcRate').value) / 100 / 12;
    const term  = parseInt(document.getElementById('calcTerm').value) * 12;
    if (!price || !rate || !term) return;
    const principal = price * (1 - down);
    const monthly = principal * rate / (1 - Math.pow(1 + rate, -term));
    const result = document.getElementById('calcResult');
    result.style.display = 'block';
    result.innerHTML = `<div class="core-calc-monthly">$${Math.round(monthly).toLocaleString()}<span>/mo</span></div><div class="core-calc-note">Estimated principal & interest only</div>`;
  }

  // ═══════════════════════════════════════════════
  //  WHATSAPP BUTTON
  // ═══════════════════════════════════════════════
  function initWhatsApp() {
    if (!cfg.features?.whatsappButton || !cfg.whatsapp) return;
    const btn = document.createElement('a');
    btn.href = `https://wa.me/${cfg.whatsapp}`;
    btn.target = '_blank';
    btn.className = 'core-whatsapp-btn';
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;
    btn.title = 'Chat on WhatsApp';
    document.body.appendChild(btn);
  }

  // ═══════════════════════════════════════════════
  //  TOAST NOTIFICATION
  // ═══════════════════════════════════════════════
  function showToast(msg, type = 'success') {
    let toast = document.getElementById('coreToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'coreToast';
      toast.className = 'core-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = `core-toast core-toast-${type} show`;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // ═══════════════════════════════════════════════
  //  INIT — Call once on every public page
  // ═══════════════════════════════════════════════
  function init() {
    applyTheme();
    applyBrand();
    if (cfg.features?.backToTop)    initBackToTop();
    if (cfg.features?.whatsappButton) initWhatsApp();
    if (cfg.features?.leadPopup)    initLeadPopup();
    if (cfg.features?.shareButton)  initShareButton();
  }

  // ── Public API ──
  return {
    init,
    applyTheme,
    applyBrand,
    db,
    API,
    loadProperties,
    renderListings,
    loadProperty,
    trackView,
    submitEnquiry,
    filterByMarket,
    initShareButton,
    initBackToTop,
    initLeadPopup,
    initMortgageCalculator,
    initWhatsApp,
    calcMortgage,
    showToast,
    isNew,
    soldOverlay,
    newBadge,
    formatPhone,
    get allProps() { return _allProps; },
  };

})();
