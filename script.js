const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const header = document.querySelector('.site-header');
if (header) {
  const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
}

// The Google tag is loaded only after an explicit analytics choice.
const analyticsBanner = document.getElementById('analytics-banner');
const analyticsSettings = document.getElementById('analytics-settings');
const analyticsAccept = document.getElementById('analytics-accept');
const analyticsDecline = document.getElementById('analytics-decline');
const measurementId = document.body.dataset.gaMeasurementId;
const consentKey = 'mimarob-analytics-consent';
let googleTagLoaded = false;

function readAnalyticsChoice() {
  try {
    return localStorage.getItem(consentKey);
  } catch {
    return null;
  }
}

function saveAnalyticsChoice(choice) {
  try {
    localStorage.setItem(consentKey, choice);
  } catch {
    // Private browsing may prevent persistence; the choice still applies now.
  }
}

function clearGoogleAnalyticsCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0];
    if (!/^_ga(?:_|$)/.test(name)) continue;
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.mimarob.com`;
  }
}

function loadGoogleAnalytics() {
  if (googleTagLoaded || !/^G-[A-Z0-9]+$/.test(measurementId || '')) return;
  if (!['mimarob.com', 'www.mimarob.com'].includes(location.hostname)) return;

  googleTagLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });
  window.gtag('consent', 'update', { analytics_storage: 'granted' });
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(tag);
}

if (analyticsBanner && analyticsSettings && analyticsAccept && analyticsDecline) {
  const choice = readAnalyticsChoice();
  analyticsBanner.hidden = choice === 'accepted' || choice === 'declined';
  if (choice === 'accepted') loadGoogleAnalytics();
  if (!analyticsBanner.hidden) analyticsDecline.focus();

  analyticsSettings.addEventListener('click', () => {
    analyticsBanner.hidden = false;
    analyticsDecline.focus();
  });

  analyticsAccept.addEventListener('click', () => {
    saveAnalyticsChoice('accepted');
    analyticsBanner.hidden = true;
    analyticsSettings.focus();
    loadGoogleAnalytics();
  });

  analyticsDecline.addEventListener('click', () => {
    saveAnalyticsChoice('declined');
    analyticsBanner.hidden = true;
    analyticsSettings.focus();
    if (googleTagLoaded) {
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
      clearGoogleAnalyticsCookies();
      location.reload();
    }
  });
}
