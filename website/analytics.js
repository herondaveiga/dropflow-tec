// Mensuração opcional: nenhum recurso do Google é carregado antes da escolha.
(() => {
  'use strict';
  const id = 'G-LZK895S4JF';
  const key = 'dropflow-analytics-v1';
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  const panel = document.querySelector('[data-analytics-consent]');
  if (!panel || !canonical || location.hostname !== 'dropflow.tec.br') return;
  let consent = null, started = false;
  try { consent = localStorage.getItem(key); } catch { /* Navegação sem persistência. */ }
  const path = new URL(canonical).pathname;
  const group = path.startsWith('/referencias/') ? 'referencias' : path.startsWith('/guias/') ? 'guias' : path.startsWith('/servicos/') ? 'servicos' : path.startsWith('/cidades/') ? 'cidades' : path === '/' ? 'inicio' : 'institucional';
  function start() {
    if (started || consent !== 'granted') return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    let referrer = '';
    try { referrer = new URL(document.referrer).origin + '/'; } catch { /* Acesso direto. */ }
    window.gtag('config', id, {
      page_location: canonical, page_referrer: referrer, content_group: group,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_expires: 60 * 60 * 24 * 180
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function choose(value) {
    consent = value;
    try { localStorage.setItem(key, value); } catch { /* A escolha vale nesta página. */ }
    panel.hidden = true;
    if (value === 'granted') start();
    else {
      window['ga-disable-' + id] = true;
      // Remove somente os cookies desta implantação, sem afetar outros serviços.
      for (const name of ['_ga', '_ga_LZK895S4JF']) {
        for (const domain of ['', '; domain=dropflow.tec.br', '; domain=.dropflow.tec.br']) {
          document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax; Secure';
        }
      }
      if (started) location.reload();
    }
  }
  panel.querySelector('[data-analytics-accept]').addEventListener('click', () => choose('granted'));
  panel.querySelector('[data-analytics-reject]').addEventListener('click', () => choose('denied'));
  document.querySelector('[data-analytics-settings]').addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('[data-analytics-reject]').focus();
  });
  panel.hidden = consent === 'granted' || consent === 'denied';
  start();
  function event(name, detail) {
    if (consent !== 'granted' || !started) return;
    window.gtag('event', name, { ...detail, content_group: group, page_location: canonical, send_to: id });
  }
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!link) return;
    const url = new URL(link.href);
    if (url.hostname !== 'wa.me' || url.pathname !== '/5547997676672') return;
    const placement = link.classList.contains('whatsapp-float') ? 'flutuante' : link.closest('header') ? 'cabecalho' : 'conteudo';
    event('whatsapp_contact_click', { cta_position: placement });
  });
  window.addEventListener('dropflow:interaction', e => {
    if (e.detail?.event === 'demo_interaction' && Number.isInteger(e.detail.step) && e.detail.step >= 1 && e.detail.step <= 4) {
      event('demo_interaction', { step: e.detail.step });
    }
  });
})();
