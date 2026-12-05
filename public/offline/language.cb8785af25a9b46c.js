const translations = {
  en: ['You’re offline', 'Reconnect to review invoices and use chat.', 'Try again', 'Language'],
  es: ['Sin conexión', 'Vuelve a conectarte para revisar facturas y usar el chat.', 'Reintentar', 'Idioma'],
  de: ['Du bist offline', 'Stelle die Verbindung wieder her, um Rechnungen zu prüfen und den Chat zu nutzen.', 'Erneut versuchen', 'Sprache'],
  fr: ['Vous êtes hors ligne', 'Reconnectez-vous pour vérifier les factures et utiliser le chat.', 'Réessayer', 'Langue'],
  it: ['Sei offline', 'Riconnettiti per verificare le fatture e usare la chat.', 'Riprova', 'Lingua']
};
const selector = document.querySelector('select');
function render(value) {
  const locale = Object.hasOwn(translations, value) ? value : 'en';
  const [heading, detail, action, language] = translations[locale];
  document.documentElement.lang = locale;
  document.title = heading + ' · Foster';
  document.querySelector('h1').textContent = heading;
  document.querySelector('p').textContent = detail;
  document.querySelector('button').textContent = action;
  selector.setAttribute('aria-label', language);
  selector.value = locale;
}
let preferred = navigator.language.split('-')[0];
try {
  preferred = localStorage.getItem('foster-locale') || preferred;
  const theme = localStorage.getItem('foster-theme');
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
} catch { /* Browser storage can be disabled. */ }
render(preferred);
selector.addEventListener('change', () => { render(selector.value); });
document.querySelector('button').addEventListener('click', () => location.reload());
