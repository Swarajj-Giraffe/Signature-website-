import {createRoot, hydrateRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import {fresh2goTheme} from './theme/fresh2go.js';
import {Capabilities} from './Capabilities';

/* Astryx island: the capabilities tabs, prerendered at build and hydrated here. */
export function mount(el: HTMLElement) {
  const app = <Theme theme={fresh2goTheme} mode="light"><Capabilities /></Theme>;
  if (el.firstElementChild) hydrateRoot(el, app); else createRoot(el).render(app);
  const names = ['data-astryx-theme', 'data-astryx-theme-colors', 'data-astryx-scheme', 'data-theme'];
  const strip = () => { for (const a of names) document.documentElement.removeAttribute(a); };
  new MutationObserver(strip).observe(document.documentElement, {attributes: true, attributeFilter: names});
  strip();
}
