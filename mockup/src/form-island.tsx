import {createRoot, hydrateRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import {fresh2goTheme} from './theme/fresh2go.js';
import {SampleForm} from './SampleForm';

/* Astryx island: the sample form, prerendered at build (scripts/prerender.mjs) and hydrated here. */
export function mount(formEl: HTMLElement) {
  const app = (
    <Theme theme={fresh2goTheme} mode="light">
      <SampleForm />
    </Theme>
  );
  if (formEl.firstElementChild) hydrateRoot(formEl, app);
  else createRoot(formEl).render(app);
  // Astryx's root <Theme> copies its theme onto <html>, which would restyle every heading on the page.
  // The form's own wrapper keeps the attribute, so the theme stays scoped to the form.
  const names = ['data-astryx-theme', 'data-astryx-theme-colors', 'data-astryx-scheme', 'data-theme'];
  const strip = () => { for (const a of names) document.documentElement.removeAttribute(a); };
  new MutationObserver(strip).observe(document.documentElement, {attributes: true, attributeFilter: names});
  strip();
}
