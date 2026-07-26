const R = globalThis.React;
export const Fragment = R.Fragment;
function make(type, props, key) {
  const { children, ...rest } = props || {};
  if (key !== undefined) rest.key = key;
  return children === undefined ? R.createElement(type, rest) : R.createElement(type, rest, children);
}
export const jsx = make;
export const jsxs = make;
export const jsxDEV = make;
