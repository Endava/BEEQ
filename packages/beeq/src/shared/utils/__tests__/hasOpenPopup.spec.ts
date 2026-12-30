import { describe, expect, it } from 'vitest';

import { hasOpenPopup } from '..';

const createHost = (tag: string, open: boolean) => {
  const host = document.createElement('div');
  const wrapper = document.createElement('section');
  wrapper.appendChild(Object.assign(document.createElement(tag), { open }));
  host.appendChild(wrapper);
  return host;
};

describe(hasOpenPopup.name, () => {
  it.each(['bq-date-picker', 'bq-dropdown', 'bq-select', 'bq-time-picker'])(
    'should return true only while a nested %s is open',
    (tag) => {
      expect(hasOpenPopup(createHost(tag, true))).toBe(true);
      expect(hasOpenPopup(createHost(tag, false))).toBe(false);
    },
  );

  it('should ignore other open elements', () => {
    expect(hasOpenPopup(createHost('details', true))).toBe(false);
  });

  it('should ignore an open popup outside the element', () => {
    const outside = createHost('bq-select', true);
    const host = document.createElement('div');
    outside.appendChild(host);

    expect(hasOpenPopup(host)).toBe(false);
  });
});
