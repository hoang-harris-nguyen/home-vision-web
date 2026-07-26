import { React } from '../shims/react-auto.js';
export default function Image({ src, alt, width, height, className, style, priority, fill, quality, sizes, placeholder, blurDataURL, loader, unoptimized, ...rest }) {
  const s = typeof src === 'object' && src ? (src.src || '') : src;
  const st = fill ? { position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', ...style } : style;
  return React.createElement('img', { src: s, alt: alt ?? '', width: fill?undefined:width, height: fill?undefined:height, className, style: st, ...rest });
}
