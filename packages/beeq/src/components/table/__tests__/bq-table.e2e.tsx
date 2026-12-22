import { h } from '@stencil/core';
import { describe, expect, it, render } from '@stencil/vitest';

import { computedStyle, resolveColorToken } from '../../../shared/test-utils';

// Minimal table fixture — reused across tests
const mkTable = (extraTableClass = '', extraRowClass = '') => (
  <table class={`bq-table ${extraTableClass}`.trim()}>
    <thead>
      <tr>
        <th>Name</th>
        <th>Status</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr class={extraRowClass || undefined}>
        <td>John Doe</td>
        <td>Active</td>
        <td>100 €</td>
      </tr>
      <tr>
        <td>Alice Smith</td>
        <td>Pending</td>
        <td>200 €</td>
      </tr>
    </tbody>
  </table>
);

describe('bq-table', () => {
  it('should render', async () => {
    const { root } = await render(mkTable());
    expect(root).not.toBeNull();
    expect(root.tagName.toLowerCase()).toBe('table');
    expect(root).toHaveClass('bq-table');
  });

  it('should render thead, tbody, th and td elements', async () => {
    const { root } = await render(mkTable());
    expect(root.querySelector('thead')).not.toBeNull();
    expect(root.querySelector('tbody')).not.toBeNull();
    expect(root.querySelector('th')).not.toBeNull();
    expect(root.querySelector('td')).not.toBeNull();
  });

  it('should apply default cell padding', async () => {
    await render(mkTable());
    const style = computedStyle('table.bq-table td', ['paddingBlock', 'paddingInline']);
    // --bq-table--cell-padding-block / inline: var(--bq-spacing-m) = 16px
    expect(style).toEqual({ paddingBlock: '16px', paddingInline: '16px' });
  });

  it('should apply default header padding', async () => {
    await render(mkTable());
    const style = computedStyle('table.bq-table th', ['paddingBlock', 'paddingInline']);
    // --bq-table--header-padding-block: var(--bq-spacing-xs) = 8px
    // --bq-table--header-padding-inline: var(--bq-spacing-m) = 16px
    expect(style).toEqual({ paddingBlock: '8px', paddingInline: '16px' });
  });

  it('should apply compact cell padding when `.compact` is set', async () => {
    await render(mkTable('compact'));
    const style = computedStyle('table.bq-table.compact td', ['paddingBlock', 'paddingInline']);
    // --bq-table--cell-padding-block / inline: var(--bq-spacing-xs2) = 4px
    expect(style).toEqual({ paddingBlock: '4px', paddingInline: '4px' });
  });

  it('should apply compact header padding when `.compact` is set', async () => {
    await render(mkTable('compact'));
    const style = computedStyle('table.bq-table.compact th', ['paddingBlock', 'paddingInline']);
    // --bq-table--header-padding-block / inline: var(--bq-spacing-xs2) = 4px
    expect(style).toEqual({ paddingBlock: '4px', paddingInline: '4px' });
  });

  it.each(['', 'compact', 'bordered', 'compact bordered'])(
    'should preserve row and table layout when selection changes (%s)',
    async (tableClass) => {
      const { root } = await render(
        <div>
          {mkTable(tableClass)}
          <p>Content after the table</p>
        </div>,
      );
      const table = root.querySelector('table');
      const rows = Array.from(root.querySelectorAll('tbody tr'));
      const content = root.querySelector('p');

      expect(table).not.toBeNull();
      expect(rows).toHaveLength(2);
      expect(content).not.toBeNull();
      if (!table || !content) throw new Error('Table fixture is incomplete');

      const measure = () => ({
        rows: rows.map((row) => row.getBoundingClientRect().height),
        table: table.getBoundingClientRect().height,
        contentTop: content.getBoundingClientRect().top,
      });
      for (const borderWidth of ['1px', '4px']) {
        table.style.setProperty('--bq-table--border-width', borderWidth);
        const initial = measure();
        expect(initial.rows.every((height) => height > 0)).toBe(true);

        rows[0].classList.add('selected');
        expect(measure()).toEqual(initial);
        expect(getComputedStyle(rows[0]).borderBlockEndWidth).toBe(borderWidth);

        rows[1].classList.add('selected');
        expect(measure()).toEqual(initial);

        rows[0].classList.remove('selected');
        expect(measure()).toEqual(initial);

        rows[1].classList.remove('selected');
        expect(measure()).toEqual(initial);
      }
    },
  );

  it('should apply border-separate and border on `.bordered` table', async () => {
    await render(mkTable('bordered'));
    const style = computedStyle('table.bq-table.bordered', ['borderCollapse']);
    expect(style.borderCollapse).toBe('separate');
  });

  it('should apply corner radius to first header cell in `.bordered` table', async () => {
    await render(mkTable('bordered'));
    const style = computedStyle('table.bq-table.bordered thead th:first-child', ['borderStartStartRadius']);
    // --bq-table--border-radius: var(--bq-radius--m) = 8px
    expect(parseFloat(style.borderStartStartRadius)).toBeGreaterThan(0);
  });

  it('should apply corner radius to last cell of last row in `.bordered` table', async () => {
    await render(mkTable('bordered'));
    const style = computedStyle('table.bq-table.bordered tbody tr:last-child td:last-child', ['borderEndEndRadius']);
    expect(parseFloat(style.borderEndEndRadius)).toBeGreaterThan(0);
  });

  it('should apply overflow-x auto on `.bq-table--container`', async () => {
    const { root } = await render(<div class="bq-table--container">{mkTable()}</div>);
    expect(root.classList.contains('bq-table--container')).toBe(true);
    const style = computedStyle('.bq-table--container', ['overflowX']);
    expect(style.overflowX).toBe('auto');
  });
  it('should use the default text colour for headers and cells', async () => {
    const { root } = await render(mkTable());
    const expected = resolveColorToken('--bq-text--primary', root);

    expect(resolveColorToken('--bq-table--text-color', root)).toBe(expected);
    expect(computedStyle('table.bq-table th', ['color']).color).toBe(expected);
    expect(computedStyle('table.bq-table td', ['color']).color).toBe(expected);
  });

  it('should use the brand colours for the selected row', async () => {
    const { root } = await render(mkTable('', 'selected'));
    const style = computedStyle('table.bq-table tr.selected', ['backgroundColor', 'outlineColor']);

    expect(style).toEqual({
      backgroundColor: resolveColorToken('--bq-ui--brand-alt', root),
      outlineColor: resolveColorToken('--bq-stroke--brand', root),
    });
  });

  it('should use the border colour custom property on `.bordered` table cells', async () => {
    const { root } = await render(mkTable('bordered'));

    expect(computedStyle('table.bq-table.bordered td', ['borderInlineStartColor']).borderInlineStartColor).toBe(
      resolveColorToken('--bq-stroke--primary', root),
    );

    root.style.setProperty('--bq-table--border-color', 'rgb(255, 0, 0)');

    expect(computedStyle('table.bq-table.bordered td', ['borderInlineStartColor']).borderInlineStartColor).toBe(
      'rgb(255, 0, 0)',
    );
    expect(computedStyle('table.bq-table.bordered', ['borderInlineStartColor']).borderInlineStartColor).toBe(
      'rgb(255, 0, 0)',
    );
  });

  it('should apply a custom text colour', async () => {
    const { root } = await render(mkTable());

    root.style.setProperty('--bq-table--text-color', 'rgb(0, 0, 255)');

    expect(computedStyle('table.bq-table th', ['color']).color).toBe('rgb(0, 0, 255)');
    expect(computedStyle('table.bq-table td', ['color']).color).toBe('rgb(0, 0, 255)');
  });
});
