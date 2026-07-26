import { React } from '../shims/react-auto.js';
export default function Link({ href, children, prefetch, replace, scroll, shallow, locale, passHref, legacyBehavior, ...rest }) {
  const h = typeof href === 'object' && href ? (href.pathname || '#') : (href || '#');
  return React.createElement('a', { href: h, ...rest }, children);
}
