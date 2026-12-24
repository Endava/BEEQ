import { h } from '@stencil/core';
import { afterEach, beforeEach, describe, expect, it, render, vi, waitForStable } from '@stencil/vitest';
import { cdp, userEvent } from 'vitest/browser';

import { sleep } from '../../../shared/test-utils';
import { computedStyle } from '../../../shared/test-utils/computedStyle';
import { resolveColorToken } from '../../../shared/test-utils/resolveColorToken';

/** Waits for any running CSS transition inside the element's shadow root to finish */
const waitForTransitions = async (element: Element) => {
  const animations = element.shadowRoot?.getAnimations() ?? [];
  await Promise.all(animations.map((animation) => animation.finished));
};

const getInput = (select: HTMLBqSelectElement) => select.shadowRoot?.querySelector<HTMLInputElement>('input');
const getControl = (select: HTMLBqSelectElement) =>
  select.shadowRoot?.querySelector<HTMLElement>('.bq-select__control');
const getDropdown = (select: HTMLBqSelectElement) =>
  select.shadowRoot?.querySelector<HTMLBqDropdownElement>('bq-dropdown');
const getOptionsPanel = (select: HTMLBqSelectElement) =>
  getDropdown(select)
    ?.shadowRoot?.querySelector<HTMLBqPanelElement>('bq-panel')
    ?.shadowRoot?.querySelector<HTMLElement>('[part="panel"]');
const getOptionRow = (option: HTMLBqOptionElement) => option.shadowRoot?.querySelector<HTMLElement>('[part="item"]');
const waitForReveal = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
const getClearButton = (select: HTMLBqSelectElement) =>
  select.shadowRoot?.querySelector('bq-button')?.shadowRoot?.querySelector<HTMLButtonElement>('[part="button"]');
const getOptionButton = (option: HTMLBqOptionElement) =>
  option.shadowRoot?.querySelector<HTMLButtonElement>('button[part="base"]');
const getOptionSelectionControl = (option: HTMLBqOptionElement) =>
  option.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
const getOptionExpandButton = (option: HTMLBqOptionElement) =>
  option.shadowRoot?.querySelector<HTMLBqButtonElement>('[part="expand"]');
const getOptionExpandButtonControl = (option: HTMLBqOptionElement) =>
  getOptionExpandButton(option)?.shadowRoot?.querySelector<HTMLButtonElement>('[part="button"]');
const getOptionCheckbox = (option: HTMLBqOptionElement) =>
  option.shadowRoot?.querySelector<HTMLBqCheckboxElement>('bq-checkbox');
const getOptionCheckboxInput = (option: HTMLBqOptionElement) =>
  getOptionCheckbox(option)?.shadowRoot?.querySelector<HTMLInputElement>('[part="input"]');
const getOptionCheckboxBase = (option: HTMLBqOptionElement) =>
  getOptionCheckbox(option)?.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
const getOptionCheckboxMark = (option: HTMLBqOptionElement) =>
  getOptionCheckbox(option)?.shadowRoot?.querySelector<HTMLElement>('[part="checkbox"]');
const getOptionSelectionSummary = (option: HTMLBqOptionElement) =>
  option.shadowRoot?.querySelector<HTMLElement>('[part="selection-summary"]');
const getHelperText = (select: HTMLBqSelectElement) =>
  select.shadowRoot?.querySelector<HTMLElement>('[part="helper-text"]');
const setDropdownOpen = (select: HTMLBqSelectElement, open: boolean) => {
  getDropdown(select)?.dispatchEvent(
    new CustomEvent('bqOpen', {
      bubbles: true,
      composed: true,
      detail: { open },
    }),
  );
};
/**
 * Resolves the select's native input from Chromium's accessibility tree.
 * The test runs inside an iframe, so the CDP evaluation (top-level page) reaches the input through it.
 */
const getInputAccessibleNode = async (select: HTMLBqSelectElement) => {
  const probe = `bq-ax-${Math.random().toString(36).slice(2)}`;
  const input = getInput(select);
  input?.setAttribute('data-ax-probe', probe);

  const client = cdp();
  try {
    const { result } = await client.send('Runtime.evaluate', {
      expression: `(() => {
        const find = (root) => {
          for (const el of root.querySelectorAll('*')) {
            if (el.getAttribute('data-ax-probe') === '${probe}') return el;
            const found = (el.shadowRoot && find(el.shadowRoot)) || (el.contentDocument && find(el.contentDocument));
            if (found) return found;
          }
          return null;
        };
        return find(document);
      })()`,
    });
    const { nodes } = await client.send('Accessibility.getPartialAXTree', {
      objectId: result.objectId,
      fetchRelatives: false,
    });
    return nodes[0];
  } finally {
    input?.removeAttribute('data-ax-probe');
  }
};

const getAccessibleName = async (select: HTMLBqSelectElement): Promise<string> =>
  (await getInputAccessibleNode(select))?.name?.value ?? '';

const createOption = (value: string, label = value) => {
  const option = document.createElement('bq-option');
  option.value = value;
  option.textContent = label;
  return option;
};

afterEach(() => {
  vi.restoreAllMocks();
});

// Hover/click tests leave the Playwright cursor where they finished, so a freshly rendered element can
// render under it and pick up `:hover` styles. Before each test, park the cursor in the bottom-right corner
// of the top-level page (CDP coordinates), which lies outside the scaled test iframe.
const movePointerOff = () =>
  cdp().send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: window.top.innerWidth - 1,
    y: window.top.innerHeight - 1,
  });

beforeEach(async () => {
  await movePointerOff();
});

describe('bq-select', () => {
  it('should render', async () => {
    const { root } = await render(<bq-select name="bq-select" />);

    expect(root).not.toBeNull();
  });

  it('should have shadow root', async () => {
    const { root } = await render(<bq-select name="bq-select" />);

    expect(root).toHaveShadowRoot();
  });

  it('should preserve the native control geometry and transition', async () => {
    const { root } = await render(
      <bq-select name="bq-select">
        <span slot="label">Select label</span>
        <span slot="helper-text">Helper text</span>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    await waitForStable(root);

    const label = select.shadowRoot?.querySelector<HTMLElement>('[part="label"]');
    const helper = getHelperText(select);
    const control = getControl(select);
    const input = getInput(select);
    const inputOutline = select.shadowRoot?.querySelector<HTMLElement>('[part="input-outline"]');
    const labelStyle = getComputedStyle(label);
    const helperStyle = getComputedStyle(helper);
    const controlStyle = getComputedStyle(control);
    const inputStyle = getComputedStyle(input);
    const inputOutlineStyle = getComputedStyle(inputOutline);

    expect(labelStyle.marginBlockEnd).toBe('8px');
    expect(labelStyle.fontSize).toBe('14px');
    expect(helperStyle.marginBlockStart).toBe('8px');
    expect(helperStyle.fontSize).toBe('14px');
    expect(controlStyle.padding).toBe('11px 15px');
    expect(controlStyle.borderRadius).toBe('8px');
    expect(controlStyle.borderWidth).toBe('1px');
    expect(controlStyle.transitionDuration).toBe('0.15s');
    expect(controlStyle.transitionProperty).toBe('border-color, box-shadow');
    expect(controlStyle.transitionTimingFunction).toBe('cubic-bezier(0.4, 0, 0.2, 1)');
    expect(inputOutlineStyle.display).toBe('flex');
    expect(inputOutlineStyle.flex).toBe('1 1 0%');
    expect(inputOutlineStyle.overflowX).toBe('auto');
    expect(inputStyle.display).toBe('block');
    expect(inputStyle.flex).toBe('1 1 auto');
    expect(inputStyle.minBlockSize).toBe('24px');
    expect(inputStyle.minInlineSize).toBe('0px');
    expect(inputStyle.padding).toBe('0px');
    expect(inputStyle.borderStyle).toBe('none');
    expect(inputStyle.outlineStyle).toBe('none');
  });

  it('should use native hidden attributes for optional internal content', async () => {
    const { root } = await render(<bq-select name="bq-select" />);
    const select = root as HTMLBqSelectElement;
    await waitForStable(root);

    for (const part of ['label', 'prefix', 'helper-text']) {
      const element = select.shadowRoot?.querySelector<HTMLElement>(`[part="${part}"]`);
      expect(element, part).toHaveAttribute('hidden');
      expect(getComputedStyle(element).display, part).toBe('none');
    }
  });

  it('should render the default suffix icon', async () => {
    const { root } = await render(<bq-select name="bq-select" />);
    const select = root as HTMLBqSelectElement;

    expect(select.shadowRoot?.querySelector('bq-icon[name="caret-down"]')).not.toBeNull();
  });

  it('should render with prefix icon', async () => {
    const { root } = await render(
      <bq-select name="bq-select">
        <bq-icon name="user-circle" slot="prefix" />
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForStable(root);

    expect(select.shadowRoot?.querySelector('.bq-select__control--prefix')).not.toHaveAttribute('hidden');
  });

  it('should render with label content', async () => {
    const { root } = await render(
      <bq-select name="bq-select">
        <span slot="label">Select label</span>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForStable(root);

    expect(select.shadowRoot?.querySelector('.bq-select__label')).not.toHaveAttribute('hidden');
  });

  it('should render with helper content', async () => {
    const { root } = await render(
      <bq-select name="bq-select">
        <span slot="helper-text">Helper text</span>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForStable(root);

    expect(select.shadowRoot?.querySelector('.bq-select__helper-text')).not.toHaveAttribute('hidden');
  });

  it('should render with options', async () => {
    const { root } = await render(
      <bq-select name="bq-select">
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );

    expect(root.querySelectorAll('bq-option')).toHaveLength(3);
  });

  it('should draw the standard focus ring around the control', async () => {
    const { root } = await render(<bq-select name="bq-select" />);
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    await waitForStable(root);

    await userEvent.click(input);
    await waitForTransitions(root);

    const controlStyle = getComputedStyle(getControl(select));
    expect(controlStyle.borderColor).toBe(resolveColorToken('--bq-stroke--brand'));
    expect(controlStyle.outlineColor).toBe(resolveColorToken('--bq-stroke--brand'));
    expect(controlStyle.outlineOffset).toBe('0px');
    expect(controlStyle.outlineStyle).toBe('solid');
    expect(controlStyle.outlineWidth).toBe('1px');
  });

  it('should reveal the clear button with the original spacing and part reset', async () => {
    const { root } = await render(
      <bq-select name="bq-select" value="1">
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    await waitForStable(root);

    const clearButton = select.shadowRoot?.querySelector<HTMLBqButtonElement>('[part="clear-btn"]');
    const clearButtonControl = getClearButton(select);
    const clearIcon = clearButton?.querySelector('bq-icon');
    expect(getComputedStyle(clearButton).display).toBe('none');

    await userEvent.hover(getControl(select));
    await expect.poll(() => getComputedStyle(clearButton).display).toBe('block');

    expect(getComputedStyle(clearButton).marginInlineStart).toBe('8px');
    expect(getComputedStyle(clearButtonControl).padding).toBe('0px');
    expect(getComputedStyle(clearButtonControl).borderStyle).toBe('none');
    expect(getComputedStyle(clearIcon).display).toBe('flex');
  });

  it('should preserve suffix rotation and transition timing', async () => {
    const { root, setProps } = await render(<bq-select name="bq-select" />);
    const select = root as HTMLBqSelectElement;
    const suffix = select.shadowRoot?.querySelector<HTMLElement>('[part="suffix"]');
    await waitForStable(root);

    let suffixStyle = getComputedStyle(suffix);
    expect(suffixStyle.transform).toBe('matrix(1, 0, 0, 1, 0, 0)');
    expect(suffixStyle.transitionDuration).toBe('0.3s');
    expect(suffixStyle.transitionProperty).toBe('transform');
    expect(suffixStyle.transitionTimingFunction).toBe('cubic-bezier(0.4, 0, 0.2, 1)');

    await setProps({ open: true });
    await waitForStable(root);
    await waitForTransitions(root);

    suffixStyle = getComputedStyle(suffix);
    expect(suffixStyle.transform).toBe('matrix(-1, 0, 0, -1, 0, 0)');
  });

  it('should reflect `enable-checkboxes`', async () => {
    const { root, setProps } = await render(<bq-select name="bq-select" />);

    expect(root).not.toHaveAttribute('enable-checkboxes');

    await setProps({ enableCheckboxes: true });
    expect(root).toHaveAttribute('enable-checkboxes');

    await setProps({ enableCheckboxes: false });
    expect(root).not.toHaveAttribute('enable-checkboxes');
  });

  it('should apply checkbox presentation to options added after load', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select" multiple enableCheckboxes>
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const option = document.createElement('bq-option');
    option.value = '2';
    option.textContent = 'Option 2';

    await waitForChanges();
    select.appendChild(option);
    await waitForStable(root);

    expect(option.shadowRoot?.querySelector('bq-checkbox')).not.toBeNull();
  });

  it('should activate nested presentation when nested options are added after load', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select">
        <bq-option value="frontend">Frontend</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parentOption = document.createElement('bq-option') as HTMLBqOptionElement;
    const childOption = document.createElement('bq-option') as HTMLBqOptionElement;

    parentOption.value = 'backend';
    parentOption.textContent = 'Backend';
    childOption.slot = 'options';
    childOption.value = 'node';
    childOption.textContent = 'Node.js';
    parentOption.append(childOption);
    select.append(parentOption);
    await waitForChanges();
    await waitForStable(root);

    expect(getInput(select)).toEqualAttribute('aria-haspopup', 'tree');
    expect(parentOption).toEqualAttribute('role', 'treeitem');
    expect(childOption).toEqualAttribute('role', 'treeitem');
    expect(getOptionCheckbox(parentOption)).not.toBeNull();
    expect(getOptionCheckbox(childOption)).not.toBeNull();
  });

  it('should only render checkboxes for multiple selection', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select">
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const option = root.querySelector('bq-option') as HTMLBqOptionElement;

    await waitForChanges();
    expect(getOptionCheckbox(option)).toBeNull();

    await setProps({ enableCheckboxes: true });
    await waitForChanges();
    expect(getOptionCheckbox(option)).toBeNull();

    await setProps({ multiple: true });
    await waitForChanges();
    expect(getOptionCheckbox(option)).not.toBeNull();

    await setProps({ enableCheckboxes: false });
    await waitForChanges();
    expect(getOptionCheckbox(option)).toBeNull();

    await setProps({ enableCheckboxes: true, multiple: false });
    await waitForChanges();
    expect(getOptionCheckbox(option)).toBeNull();

    await setProps({ multiple: true });
    await waitForChanges();
    expect(getOptionCheckbox(option)).not.toBeNull();

    await setProps({ multiple: false });
    await waitForChanges();
    expect(getOptionCheckbox(option)).toBeNull();
  });

  it('should synchronize selected and unselected checkbox states', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select" multiple enableCheckboxes>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
      </bq-select>,
    );
    const selectedOption = root.querySelector('bq-option[value="1"]') as HTMLBqOptionElement;
    const unselectedOption = root.querySelector('bq-option[value="2"]') as HTMLBqOptionElement;

    await setProps({ value: ['1'] });
    await waitForChanges();

    expect(getOptionCheckboxInput(selectedOption)?.checked).toBe(true);
    expect(getOptionCheckboxInput(unselectedOption)?.checked).toBe(false);
    expect(getOptionCheckboxInput(selectedOption)).toEqualAttribute('aria-checked', 'true');
    expect(getOptionCheckboxInput(unselectedOption)).toEqualAttribute('aria-checked', 'false');
  });

  it('should expose checkbox selection through the option semantics', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select" multiple enableCheckboxes>
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const option = root.querySelector<HTMLBqOptionElement>('bq-option');
    const checkbox = getOptionCheckbox(option);
    const input = getOptionCheckboxInput(option);

    await setProps({ value: ['1'] });
    await waitForChanges();

    expect(option).toEqualAttribute('role', 'option');
    expect(option).toEqualAttribute('aria-checked', 'true');
    expect(option).not.toHaveAttribute('aria-selected');
    expect(checkbox).toEqualAttribute('aria-hidden', 'true');
    expect(input).toEqualAttribute('tabindex', '-1');
  });

  it('should render with selected option', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select" value="1">
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForChanges();

    expect(root.querySelector('bq-option[value="1"]')).toHaveAttribute('selected');
    expect(getInput(select).value).toBe('Option 1');
  });

  it('should use the complete default slot content as the selected label', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select" value="1">
        <bq-option value="1">
          <span>Option</span> label
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForChanges();
    await waitForStable(root);

    expect(getInput(select).value).toBe('Option label');
  });

  it('should select an option and emit bqSelect', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select">
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const bqSelect = spyOnEvent('bqSelect');
    const option = root.querySelector('bq-option[value="2"]') as HTMLBqOptionElement;

    await userEvent.click(getControl(select));
    await waitForChanges();

    expect(getDropdown(select)).toHaveAttribute('open');
    expect(option).not.toHaveAttribute('selected');

    await userEvent.click(getOptionButton(option));
    await waitForChanges();

    expect(getDropdown(select)).not.toHaveAttribute('open');
    expect(option).toHaveAttribute('selected');
    expect(getInput(select).value).toBe('Option 2');
    expect(bqSelect).toHaveReceivedEventTimes(1);
  });

  it('should render tags for multiple selected options', async () => {
    const { root, setProps } = await render(
      <bq-select name="bq-select" multiple>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await setProps({ value: ['1', '2'] });

    const selectedValueElements = root.querySelectorAll('bq-option[selected]');
    const displayTags = select.shadowRoot?.querySelectorAll('bq-tag') ?? [];

    expect(selectedValueElements).toHaveLength(2);
    expect(displayTags).toHaveLength(2);
    expect(displayTags[0].textContent?.trim()).toContain('Option 1');
    expect(displayTags[1].textContent?.trim()).toContain('Option 2');
  });

  it('should contain a long checkbox option label and keep selection working', async () => {
    const { root, waitForChanges } = await render(
      <bq-select enableCheckboxes keepOpenOnSelect multiple name="bq-select" style={{ width: '260px' }}>
        <bq-option value="long">A very long option label that exceeds the available dropdown width</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const option = select.querySelector<HTMLBqOptionElement>('bq-option');

    await userEvent.click(getControl(select));
    await waitForChanges();
    await waitForStable(option);

    const base = getOptionCheckboxBase(option);
    const label = option.shadowRoot.querySelector<HTMLElement>('[part="label"]');
    const baseRect = base.getBoundingClientRect();
    const labelRect = label.getBoundingClientRect();
    const baseStyle = getComputedStyle(base);
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
    expect(labelRect.right).toBeLessThanOrEqual(baseRect.right - parseFloat(baseStyle.paddingRight) + 0.5);

    await userEvent.click(base);
    await waitForChanges();
    expect(option.selected).toBe(true);
    expect(select.value).toEqual(['long']);
  });

  it('should render and toggle checkbox options when enabled', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" keepOpenOnSelect multiple enableCheckboxes>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const option = root.querySelector('bq-option[value="2"]') as HTMLBqOptionElement;
    const bqSelect = spyOnEvent('bqSelect');

    await waitForChanges();

    expect(getOptionCheckbox(option)).not.toBeNull();
    expect(getOptionButton(option)).toBeNull();

    await userEvent.click(getControl(select));
    await waitForChanges();

    await userEvent.click(getOptionCheckboxBase(option));
    await waitForChanges();

    expect(option).toHaveAttribute('selected');
    expect(select.value).toEqual(['2']);
    expect(bqSelect).toHaveReceivedEventTimes(1);

    await userEvent.click(getOptionCheckboxBase(option));
    await waitForChanges();

    expect(option).not.toHaveAttribute('selected');
    expect(select.value).toEqual([]);
    expect(bqSelect).toHaveReceivedEventTimes(2);
  });

  it('should select by label click and checkbox click without duplicate events', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" keepOpenOnSelect multiple enableCheckboxes>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const firstOption = root.querySelector('bq-option[value="1"]') as HTMLBqOptionElement;
    const secondOption = root.querySelector('bq-option[value="2"]') as HTMLBqOptionElement;
    const bqSelect = spyOnEvent('bqSelect');

    await userEvent.click(getControl(select));
    await waitForChanges();
    await userEvent.click(getOptionCheckboxBase(firstOption));
    await waitForChanges();

    expect(firstOption).toHaveAttribute('selected');
    expect(bqSelect).toHaveReceivedEventTimes(1);

    await userEvent.click(getOptionCheckboxMark(secondOption));
    await waitForChanges();

    expect(secondOption).toHaveAttribute('selected');
    expect(bqSelect).toHaveReceivedEventTimes(2);
  });

  it.each([
    { multiple: false, enableCheckboxes: false, keepOpenOnSelect: false },
    { multiple: true, enableCheckboxes: false, keepOpenOnSelect: true },
    { multiple: true, enableCheckboxes: true, keepOpenOnSelect: true },
    { multiple: true, enableCheckboxes: true, keepOpenOnSelect: false },
  ])('should select from row padding with $multiple/$enableCheckboxes/$keepOpenOnSelect', async (props) => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <form>
        <bq-select name="choice" {...props}>
          <bq-option style={{ '--bq-option--padding-start': '24px' }} value="one">
            Option one
          </bq-option>
        </bq-select>
      </form>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');
    const option = root.querySelector<HTMLBqOptionElement>('bq-option');
    const row = option.shadowRoot.querySelector<HTMLElement>('[part="item"]');

    await userEvent.click(getControl(select));
    await waitForChanges();
    await waitForStable(root);

    await userEvent.click(getOptionSelectionControl(option));
    await waitForChanges();
    const panelOpenAfterContentClick = getDropdown(select).open;
    await select.reset(props.multiple ? [] : '');
    await waitForChanges();
    if (!panelOpenAfterContentClick) {
      await userEvent.click(getControl(select));
      await waitForChanges();
    }
    const bqSelect = spyOnEvent('bqSelect');

    const rect = row.getBoundingClientRect();
    const position = { x: 2, y: rect.height / 2 };
    expect(option.shadowRoot.elementFromPoint(rect.left + position.x, rect.top + position.y)).toBe(
      getOptionSelectionControl(option),
    );
    await userEvent.click(row, { position });
    await waitForChanges();

    expect(select.value).toEqual(props.multiple ? ['one'] : 'one');
    expect(option).toHaveAttribute('selected');
    expect(new FormData(root as HTMLFormElement).get('choice')).toBe('one');
    expect(bqSelect).toHaveReceivedEventTimes(1);
    expect(bqSelect.events[0].detail.item).toBe(option);
    expect(bqSelect.events[0].detail.value).toEqual(select.value);
    expect(getDropdown(select).open).toBe(panelOpenAfterContentClick);
    expect(select.shadowRoot.activeElement).toBe(getInput(select));
    expect(select.shadowRoot.querySelectorAll('bq-tag')).toHaveLength(Number(props.multiple));
    expect(getOptionCheckboxInput(option)?.checked).toBe(props.enableCheckboxes ? true : undefined);

    if (!panelOpenAfterContentClick) {
      await userEvent.click(getControl(select));
      await waitForChanges();
    }
    await userEvent.click(row, { position });
    await waitForChanges();

    expect(bqSelect).toHaveReceivedEventTimes(2);
    expect(select.value).toEqual(props.multiple ? [] : 'one');
    expect(option.selected).toBe(!props.multiple);
    expect(select.shadowRoot.querySelectorAll('bq-tag')).toHaveLength(0);
    expect(getOptionCheckboxInput(option)?.checked).toBe(props.enableCheckboxes ? false : undefined);
  });

  it('should select a checkbox option with Enter and Space', async () => {
    const { root, setProps, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" keepOpenOnSelect multiple enableCheckboxes>
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const option = root.querySelector('bq-option') as HTMLBqOptionElement;
    const checkbox = getOptionCheckbox(option);
    const bqSelect = spyOnEvent('bqSelect');

    await userEvent.click(getControl(select));
    await waitForChanges();
    await checkbox?.vFocus();
    await userEvent.keyboard('{Enter}');
    await waitForChanges();

    expect(option).toHaveAttribute('selected');
    expect(select.value).toEqual(['1']);
    expect(bqSelect).toHaveReceivedEventTimes(1);

    await setProps({ value: [] });
    await waitForChanges();
    await checkbox?.vFocus();
    await userEvent.keyboard(' ');
    await waitForChanges();

    expect(option).toHaveAttribute('selected');
    expect(select.value).toEqual(['1']);
    expect(bqSelect).toHaveReceivedEventTimes(2);
  });

  it('should keep selected row styling with checkboxes enabled', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select" multiple enableCheckboxes value={['1']}>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
      </bq-select>,
    );
    const selectedOption = root.querySelector('bq-option[value="1"]') as HTMLBqOptionElement;
    const unselectedOption = root.querySelector('bq-option[value="2"]') as HTMLBqOptionElement;
    const selectedLabel = getOptionCheckbox(selectedOption)?.shadowRoot?.querySelector<HTMLElement>('[part="label"]');
    const unselectedLabel =
      getOptionCheckbox(unselectedOption)?.shadowRoot?.querySelector<HTMLElement>('[part="label"]');

    await waitForChanges();

    expect(selectedOption).toHaveAttribute('selected');
    expect(selectedLabel).not.toBeNull();
    expect(unselectedLabel).not.toBeNull();
    expect(getComputedStyle(selectedLabel as HTMLElement).color).not.toBe(
      getComputedStyle(unselectedLabel as HTMLElement).color,
    );
  });

  it('should rerender when value changes externally', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select" multiple>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await setProps({ value: ['1', '2'] });
    await waitForChanges();
    expect(root.querySelectorAll('bq-option[selected]')).toHaveLength(2);

    await setProps({ value: ['3'] });
    await waitForChanges();

    const displayTags = select.shadowRoot?.querySelectorAll('bq-tag') ?? [];

    expect(root.querySelectorAll('bq-option[selected]')).toHaveLength(1);
    expect(displayTags).toHaveLength(1);
    expect(displayTags[0].textContent?.trim()).toContain('Option 3');
  });

  it('should remove the last selected option on Backspace when the input is empty', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select" multiple>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await setProps({ value: ['1', '2'] });

    const input = getInput(select);
    await userEvent.click(input);
    await userEvent.keyboard('{Backspace}');
    await waitForChanges();

    const displayTags = select.shadowRoot?.querySelectorAll('bq-tag') ?? [];

    expect(root.querySelectorAll('bq-option[selected]')).toHaveLength(1);
    expect(displayTags).toHaveLength(1);
    expect(displayTags[0].textContent?.trim()).toContain('Option 1');
  });

  it('should keep selected options when Backspace is used while typing', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select" multiple>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await setProps({ value: ['1', '2'] });

    const input = getInput(select);
    await userEvent.click(input);
    await userEvent.keyboard('Option 3');
    await waitForChanges();
    await userEvent.keyboard('{Backspace}{Backspace}');
    await waitForChanges();

    const displayTags = select.shadowRoot?.querySelectorAll('bq-tag') ?? [];

    expect(displayTags).toHaveLength(2);
    expect(displayTags[0].textContent?.trim()).toContain('Option 1');
    expect(displayTags[1].textContent?.trim()).toContain('Option 2');
    expect(input.value).toBe('Option');
  });

  it('should clear the current value and emit bqClear', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" value="2">
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const bqClear = spyOnEvent('bqClear');

    await waitForChanges();
    // The clear button is only displayed while the control is hovered or focused
    await userEvent.hover(getControl(select));
    await userEvent.click(getClearButton(select));
    await waitForChanges();

    expect(select.value).toBe('');
    expect(getInput(select).value).toBe('');
    expect(root.querySelectorAll('bq-option[selected]')).toHaveLength(0);
    expect(bqClear).toHaveReceivedEventTimes(1);
  });

  it('should clear and reset multiple values without changing the form value shape', async () => {
    const { waitForChanges } = await render(
      <form>
        <bq-select multiple name="skills" value={['1', '2']}>
          <bq-option value="1">Option 1</bq-option>
          <bq-option value="2">Option 2</bq-option>
        </bq-select>
      </form>,
    );
    const form = document.querySelector('form') as HTMLFormElement;
    const select = form.querySelector('bq-select') as HTMLBqSelectElement;

    await waitForChanges();
    expect(new FormData(form).get('skills')).toBe('1,2');

    await select.clear();
    await waitForChanges();

    expect(select.value).toEqual([]);
    expect(new FormData(form).get('skills')).toBe('');

    await select.reset(['1']);
    await waitForChanges();
    form.reset();
    await waitForChanges();

    expect(select.value).toEqual([]);
    expect(new FormData(form).get('skills')).toBe('');
  });

  describe.each([false, true])('text deletion with custom filtering=%s', (customFiltering) => {
    it.each([0, 1000])(
      'should clear a single selection on text deletion with debounceTime=%s',
      async (debounceTime) => {
        const { root, spyOnEvent, waitForChanges } = await render(
          <form>
            <button type="button">Before select</button>
            <bq-select
              debounceTime={debounceTime}
              formValidationMessage="Choose an activity"
              name="activity"
              required
              value="running"
              onBqInput={(event) => {
                if (customFiltering) event.preventDefault();
              }}
            >
              <bq-option value="running">Running</bq-option>
              <bq-option hidden value="swimming">
                Swimming
              </bq-option>
            </bq-select>
          </form>,
        );
        const form = root as HTMLFormElement;
        const select = form.querySelector<HTMLBqSelectElement>('bq-select');
        const input = getInput(select);
        const running = select.querySelector<HTMLBqOptionElement>('bq-option[value="running"]');
        const swimming = select.querySelector<HTMLBqOptionElement>('bq-option[value="swimming"]');
        const bqClear = spyOnEvent('bqClear');
        const bqInput = spyOnEvent('bqInput');
        const bqSelect = spyOnEvent('bqSelect');
        const bqBlur = spyOnEvent('bqBlur');

        await userEvent.click(form.querySelector<HTMLButtonElement>('button'));
        await userEvent.tab();
        await waitForChanges();

        expect(input.value).toBe('Running');
        expect(running.selected).toBe(true);
        expect(new FormData(form).get('activity')).toBe('running');
        expect(form.checkValidity()).toBe(true);
        expect(select.open).toBe(false);

        input.select();
        await userEvent.keyboard('{Backspace}');
        await waitForChanges();

        expect(select.value).toBe('');
        expect(input.value).toBe('');
        expect(running.selected).toBe(false);
        expect(select.querySelectorAll('bq-option[selected]')).toHaveLength(0);
        expect(swimming.hidden).toBe(false);
        expect(new FormData(form).get('activity')).toBe('');
        expect(form.checkValidity()).toBe(false);
        expect(getInput(select)).toBe(input);
        expect(select.shadowRoot.activeElement).toBe(input);
        expect(bqClear).toHaveReceivedEventTimes(1);
        expect(bqClear.events[0].detail).toBe(select);
        expect(bqSelect).toHaveReceivedEventTimes(0);
        expect(bqBlur).toHaveReceivedEventTimes(0);

        if (debounceTime) {
          expect(bqInput).toHaveReceivedEventTimes(0);
          expect(select.open).toBe(false);
        }

        await expect.poll(() => bqInput.events.length, { timeout: 3000 }).toBe(1);
        await waitForChanges();

        expect(bqInput.events[0].detail).toEqual({ value: '' });
        expect(select.open).toBe(!customFiltering);
        expect(getDropdown(select).open).toBe(!customFiltering);
        expect(bqClear).toHaveReceivedEventTimes(1);
        expect(select.shadowRoot.activeElement).toBe(input);

        await userEvent.keyboard('S');
        await expect.poll(() => bqInput.events.length, { timeout: 3000 }).toBe(2);
        await userEvent.keyboard('{Backspace}');
        await expect.poll(() => bqInput.events.length, { timeout: 3000 }).toBe(3);
        await waitForChanges();

        expect(input.value).toBe('');
        expect(select.value).toBe('');
        expect(bqClear).toHaveReceivedEventTimes(1);
        expect(bqBlur).toHaveReceivedEventTimes(0);
      },
    );

    it('should retain a single selection while editing nonempty search text', async () => {
      const { root, spyOnEvent, waitForChanges } = await render(
        <bq-select
          name="activity"
          value="running"
          onBqInput={(event) => {
            if (customFiltering) event.preventDefault();
          }}
        >
          <bq-option value="running">Running</bq-option>
          <bq-option value="swimming">Swimming</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);
      const bqClear = spyOnEvent('bqClear');

      await userEvent.click(input);
      input.setSelectionRange(input.value.length, input.value.length);
      await userEvent.keyboard('{Backspace}');
      await waitForChanges();

      expect(input.value).toBe('Runnin');
      expect(select.value).toBe('running');
      expect(select.querySelector<HTMLBqOptionElement>('bq-option[value="running"]').selected).toBe(true);
      expect(bqClear).toHaveReceivedEventTimes(0);

      await userEvent.fill(input, 'Swim');
      await waitForChanges();
      await waitForStable(root);

      expect(input.value).toBe('Swim');
      expect(select.value).toBe('running');
      expect(bqClear).toHaveReceivedEventTimes(0);
    });

    it('should retain multiple selections when deleting only the search text', async () => {
      const { root, spyOnEvent, waitForChanges } = await render(
        <form>
          <bq-select
            multiple
            name="activities"
            value={['running']}
            onBqInput={(event) => {
              if (customFiltering) event.preventDefault();
            }}
          >
            <bq-option value="running">Running</bq-option>
            <bq-option value="swimming">Swimming</bq-option>
          </bq-select>
        </form>,
      );
      const form = root as HTMLFormElement;
      const select = form.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const bqClear = spyOnEvent('bqClear');
      const bqSelect = spyOnEvent('bqSelect');

      await userEvent.click(input);
      await userEvent.fill(input, 'Swim');
      await waitForChanges();
      input.select();
      await userEvent.keyboard('{Backspace}');
      await waitForChanges();
      await waitForStable(root);

      expect(input.value).toBe('');
      expect(select.value).toEqual(['running']);
      expect(select.querySelector<HTMLBqOptionElement>('bq-option[value="running"]').selected).toBe(true);
      expect(select.shadowRoot.querySelectorAll('bq-tag')).toHaveLength(1);
      expect(new FormData(form).get('activities')).toBe('running');
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(bqClear).toHaveReceivedEventTimes(0);
      expect(bqSelect).toHaveReceivedEventTimes(0);
    });
  });

  it('should synchronize controlled single-selection state through bqClear when search text is deleted', async () => {
    let selectedValue = 'running';
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select
        name="activity"
        value={selectedValue}
        onBqClear={(event) => {
          selectedValue = String(event.detail.value);
        }}
        onBqInput={(event) => {
          event.preventDefault();
          event.target.open = true;
        }}
      >
        <bq-option value="running">Running</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const bqClear = spyOnEvent('bqClear');

    await userEvent.click(input);
    input.select();
    await userEvent.keyboard('{Delete}');
    await waitForChanges();
    await waitForStable(root);

    expect(selectedValue).toBe('');
    expect(bqClear).toHaveReceivedEventTimes(1);
    expect(select.open).toBe(true);

    select.replaceChildren(createOption('running', 'Running'));
    select.value = selectedValue;
    await waitForChanges();
    await waitForStable(root);

    expect(select.value).toBe('');
    expect(input.value).toBe('');
    expect(select.querySelector<HTMLBqOptionElement>('bq-option').selected).toBe(false);
    expect(select.shadowRoot.activeElement).toBe(input);
  });

  it('should clear a single value on whitespace-only input even with custom filtering and disableClear', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select disableClear name="activity" value="running" onBqInput={(event) => event.preventDefault()}>
        <bq-option value="running">Running</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const bqClear = spyOnEvent('bqClear');
    const bqInput = spyOnEvent('bqInput');

    await userEvent.click(input);
    await userEvent.fill(input, '   ');
    await waitForChanges();

    expect(select.value).toBe('');
    expect(select.querySelector<HTMLBqOptionElement>('bq-option').selected).toBe(false);
    expect(bqClear).toHaveReceivedEventTimes(1);
    expect(bqInput.events[0].detail).toEqual({ value: '   ' });
    expect(select.shadowRoot.activeElement).toBe(input);
  });

  it('should cancel stale debounced input after deletion without losing the new empty search event', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select debounceTime={1000} name="activity" value="running" onBqInput={(event) => event.preventDefault()}>
        <bq-option value="running">Running</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const bqClear = spyOnEvent('bqClear');
    const bqInput = spyOnEvent('bqInput');

    await userEvent.click(input);
    await userEvent.fill(input, 'Swim');
    await userEvent.clear(input);
    await waitForChanges();

    expect(select.value).toBe('');
    expect(bqClear).toHaveReceivedEventTimes(1);
    expect(bqInput).toHaveReceivedEventTimes(0);

    await expect.poll(() => bqInput.events.length, { timeout: 3000 }).toBe(1);
    await sleep(1100);

    expect(bqInput).toHaveReceivedEventTimes(1);
    expect(bqInput.events[0].detail).toEqual({ value: '' });
    expect(input.value).toBe('');
    expect(select.shadowRoot.activeElement).toBe(input);
  });

  it('should render with panel options opened', async () => {
    const { root } = await render(
      <bq-select name="bq-select" open>
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForStable(root);

    expect(getDropdown(select)).toHaveAttribute('open');
    expect(getInput(select)).toEqualAttribute('aria-expanded', 'true');
  });

  it('should do nothing when disabled', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" disabled value="2">
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    const bqFocus = spyOnEvent('bqFocus');
    const bqBlur = spyOnEvent('bqBlur');
    const bqInput = spyOnEvent('bqInput');
    const bqClear = spyOnEvent('bqClear');
    const input = getInput(select);

    await userEvent.click(getControl(select));
    input.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
    input.value = 'Option';
    input.dispatchEvent(new Event('input'));
    await select.clear();
    await waitForChanges();

    expect(getDropdown(select)).not.toHaveAttribute('open');
    expect(select.value).toBe('2');
    expect(bqFocus).toHaveReceivedEventTimes(0);
    expect(bqBlur).toHaveReceivedEventTimes(0);
    expect(bqInput).toHaveReceivedEventTimes(0);
    expect(bqClear).toHaveReceivedEventTimes(0);
  });

  it('should emit bqFocus and bqBlur events', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <div>
        <button type="button">Outside</button>
        <bq-select name="bq-select" />
      </div>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');

    const bqFocus = spyOnEvent('bqFocus');
    const bqBlur = spyOnEvent('bqBlur');
    const input = getInput(select);

    await userEvent.click(input);
    await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
    await waitForChanges();

    expect(bqFocus).toHaveReceivedEventTimes(1);
    expect(bqBlur).toHaveReceivedEventTimes(1);
    expect(bqFocus.events[0].detail).toBe(select);
    expect(bqBlur.events[0].detail).toBe(select);

    input.focus();
    input.blur();
    await waitForChanges();

    expect(bqFocus).toHaveReceivedEventTimes(2);
    expect(bqBlur).toHaveReceivedEventTimes(2);
  });

  it('should keep focus events scoped to the whole Select across shadow controls and checkboxes', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <div>
        <button type="button">Outside</button>
        <bq-select multiple enableCheckboxes name="bq-select" value={['alpha']}>
          <bq-option value="alpha">Alpha</bq-option>
          <bq-option value="beta">Beta</bq-option>
        </bq-select>
      </div>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');
    const input = getInput(select);
    const outside = root.querySelector<HTMLButtonElement>('button');
    const bqFocus = spyOnEvent('bqFocus');
    const bqBlur = spyOnEvent('bqBlur');
    const option = select.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');

    await userEvent.click(input);
    await waitForChanges();
    getClearButton(select).focus();
    const tag = select.shadowRoot.querySelector<HTMLBqTagElement>('bq-tag');
    const tagClose = tag.shadowRoot.querySelector<HTMLBqButtonElement>('bq-button');
    tagClose.shadowRoot.querySelector<HTMLButtonElement>('button').focus();
    getOptionCheckboxInput(option).focus();
    input.focus();
    await waitForChanges();

    expect(bqFocus).toHaveReceivedEventTimes(1);
    expect(bqBlur).toHaveReceivedEventTimes(0);
    expect(select.shadowRoot.activeElement).toBe(input);

    outside.focus();
    await waitForChanges();
    expect(bqBlur).toHaveReceivedEventTimes(1);

    getOptionCheckboxInput(option).focus();
    await waitForChanges();
    expect(bqFocus).toHaveReceivedEventTimes(2);

    outside.focus();
    await waitForChanges();
    expect(bqBlur).toHaveReceivedEventTimes(2);
  });

  it('should not emit focus events when moving between nested option controls', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <div>
        <button type="button">Outside</button>
        <bq-select multiple name="bq-select">
          <bq-option expanded value="parent">
            Parent
            <bq-option slot="options" value="child">
              Child
            </bq-option>
          </bq-option>
        </bq-select>
      </div>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');
    const parent = select.querySelector<HTMLBqOptionElement>('bq-option[value="parent"]');
    const child = select.querySelector<HTMLBqOptionElement>('bq-option[value="child"]');
    const bqFocus = spyOnEvent('bqFocus');
    const bqBlur = spyOnEvent('bqBlur');

    await userEvent.click(getInput(select));
    await waitForChanges();
    getOptionExpandButtonControl(parent).focus();
    getOptionCheckboxInput(child).focus();
    getInput(select).focus();
    await waitForChanges();

    expect(bqFocus).toHaveReceivedEventTimes(1);
    expect(bqBlur).toHaveReceivedEventTimes(0);

    root.querySelector<HTMLButtonElement>('button').focus();
    await waitForChanges();
    expect(bqBlur).toHaveReceivedEventTimes(1);
  });

  it('should emit bqInput and filter options while typing', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="beta">Beta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    const bqInput = spyOnEvent('bqInput');
    const input = getInput(select);
    const alphaOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');
    const betaOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');

    expect(input.readOnly).toBe(false);

    await userEvent.click(input);
    // `fill` sets the whole value in a single input event, so exactly one bqInput is emitted
    await userEvent.fill(input, 'alp');
    await waitForChanges();

    expect(bqInput).toHaveReceivedEventTimes(1);
    expect(alphaOption.hidden).toBe(false);
    expect(betaOption.hidden).toBe(true);
  });

  it.each([false, true])(
    'should emit bqInput synchronously during the native input event by default with custom filtering=%s',
    async (customFiltering) => {
      const { root, spyOnEvent } = await render(
        <bq-select
          name="bq-select"
          onBqInput={(event) => {
            if (customFiltering) event.preventDefault();
          }}
        >
          <bq-option value="alpha">Alpha</bq-option>
          <bq-option value="beta">Beta</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);
      const alphaOption = select.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');
      const betaOption = select.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');
      const bqInput = spyOnEvent('bqInput');

      expect(select.debounceTime).toBe(0);

      input.value = 'alp';
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

      // Asserted before any await or timer: the event, panel and filter all follow the native input event
      expect(bqInput).toHaveReceivedEventTimes(1);
      expect(bqInput.events[0].detail).toEqual({ value: 'alp' });
      expect(select.open).toBe(!customFiltering);
      expect(alphaOption.hidden).toBe(false);
      expect(betaOption.hidden).toBe(!customFiltering);
    },
  );

  it('should emit only the latest search text after a positive debounceTime and filter right away', async () => {
    const { root, spyOnEvent } = await render(
      <bq-select debounceTime={200} name="bq-select">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="beta">Beta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const alphaOption = select.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');
    const betaOption = select.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');
    const bqInput = spyOnEvent('bqInput');

    for (const value of ['a', 'al', 'alp']) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }

    expect(bqInput).toHaveReceivedEventTimes(0);
    expect(select.open).toBe(false);
    expect(betaOption.hidden).toBe(false);

    await expect.poll(() => bqInput.events.length, { timeout: 3000 }).toBe(1);

    // The filter runs with the emit, not after a second debounceTime delay
    expect(bqInput.events[0].detail).toEqual({ value: 'alp' });
    expect(select.open).toBe(true);
    expect(alphaOption.hidden).toBe(false);
    expect(betaOption.hidden).toBe(true);

    await sleep(300);
    expect(bqInput).toHaveReceivedEventTimes(1);
  });

  it('should apply debounceTime changes to the next search input', async () => {
    const { root, setProps, spyOnEvent } = await render(
      <bq-select debounceTime={200} name="bq-select">
        <bq-option value="alpha">Alpha</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const bqInput = spyOnEvent('bqInput');
    const typeSearch = (value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    };

    await setProps({ debounceTime: 0 });
    typeSearch('a');
    expect(bqInput).toHaveReceivedEventTimes(1);

    await setProps({ debounceTime: 200 });
    typeSearch('al');
    expect(bqInput).toHaveReceivedEventTimes(1);

    await expect.poll(() => bqInput.events.length, { timeout: 3000 }).toBe(2);
    expect(bqInput.events.map((event) => event.detail.value)).toEqual(['a', 'al']);
  });

  describe.each([false, true])('keyboard search with multiple=%s', (multiple) => {
    it.each([false, true])(
      'should show matching keyboard search results with external filtering=%s',
      async (external) => {
        const { root, spyOnEvent, waitForChanges } = await render(
          <div>
            <button type="button">Before select</button>
            <bq-select
              multiple={multiple}
              name="keyboard-search"
              onBqInput={(event) => {
                if (!external) return;
                event.preventDefault();
                event.target.open = true;
              }}
            >
              <bq-option value="English">English</bq-option>
              <bq-option value="Spanish">Spanish</bq-option>
            </bq-select>
          </div>,
        );
        const select = root.querySelector<HTMLBqSelectElement>('bq-select');
        const input = getInput(select);
        const english = select.querySelector<HTMLBqOptionElement>('bq-option[value="English"]');
        let spanish = select.querySelector<HTMLBqOptionElement>('bq-option[value="Spanish"]');
        const bqInput = spyOnEvent('bqInput');
        const bqFocus = spyOnEvent('bqFocus');
        const bqBlur = spyOnEvent('bqBlur');

        await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
        await userEvent.tab();
        await waitForChanges();

        expect(select.shadowRoot.activeElement).toBe(input);
        expect(select.open).toBe(false);
        expect(getDropdown(select).open).toBe(false);
        expect(input).toEqualAttribute('aria-expanded', 'false');
        expect(bqFocus).toHaveReceivedEventTimes(1);

        await userEvent.keyboard('Span');
        await waitForChanges();
        await waitForStable(root);

        expect(select.open).toBe(true);
        expect(getDropdown(select).open).toBe(true);
        expect(input).toEqualAttribute('aria-expanded', 'true');
        expect(input.value).toBe('Span');
        expect(select.shadowRoot.activeElement).toBe(input);
        expect(english.hidden).toBe(!external);
        expect(spanish.hidden).toBe(false);
        expect(bqInput.events.at(-1).detail).toEqual({ value: 'Span' });

        if (external) {
          spanish = createOption('Spanish');
          select.replaceChildren(spanish);
          await waitForChanges();
          await waitForStable(root);
        }

        expect(select.open).toBe(true);
        expect(getInput(select)).toBe(input);
        expect(input.value).toBe('Span');

        await userEvent.keyboard('{ArrowDown}');
        await waitForChanges();

        expect(select.shadowRoot.activeElement).toBe(input);
        expect(input.ariaActiveDescendantElement).toBe(spanish);
        expect(select.open).toBe(true);
        expect(input.value).toBe('Span');
        expect(bqFocus).toHaveReceivedEventTimes(1);
        expect(bqBlur).toHaveReceivedEventTimes(0);
      },
    );

    it('should let canceled keyboard searches control opening after async results arrive', async () => {
      const { root, spyOnEvent, waitForChanges } = await render(
        <div>
          <button type="button">Before select</button>
          <bq-select
            multiple={multiple}
            name="controlled-keyboard-search"
            onBqInput={(event) => event.preventDefault()}
          >
            <bq-option value="English">English</bq-option>
          </bq-select>
        </div>,
      );
      const select = root.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const bqInput = spyOnEvent('bqInput');
      const bqFocus = spyOnEvent('bqFocus');
      const bqBlur = spyOnEvent('bqBlur');

      await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
      await userEvent.tab();
      await userEvent.keyboard('Span');
      await waitForChanges();
      await waitForStable(root);

      expect(select.open).toBe(false);
      expect(getDropdown(select).open).toBe(false);
      expect(input).toEqualAttribute('aria-expanded', 'false');
      expect(input.value).toBe('Span');
      expect(bqInput.events.at(-1).detail).toEqual({ value: 'Span' });
      expect(select.querySelector<HTMLBqOptionElement>('bq-option').hidden).toBe(false);

      const spanish = createOption('Spanish');
      select.replaceChildren(spanish);
      await waitForChanges();
      await waitForStable(root);

      expect(select.open).toBe(false);
      expect(input.value).toBe('Span');

      select.open = true;
      await waitForChanges();
      await waitForStable(root);

      expect(select.open).toBe(true);
      expect(getDropdown(select).open).toBe(true);
      expect(input).toEqualAttribute('aria-expanded', 'true');
      expect(getInput(select)).toBe(input);
      expect(select.shadowRoot.activeElement).toBe(input);

      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();

      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.ariaActiveDescendantElement).toBe(spanish);
      expect(input.value).toBe('Span');
      expect(bqFocus).toHaveReceivedEventTimes(1);
      expect(bqBlur).toHaveReceivedEventTimes(0);
    });

    it('should open after an uncanceled debounced keyboard search event', async () => {
      const { root, spyOnEvent, waitForChanges } = await render(
        <div>
          <button type="button">Before select</button>
          <bq-select debounceTime={1000} multiple={multiple} name="debounced-keyboard-search">
            <bq-option value="Spanish">Spanish</bq-option>
          </bq-select>
        </div>,
      );
      const select = root.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const bqInput = spyOnEvent('bqInput');

      await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
      await userEvent.tab();
      await waitForChanges();
      expect(select.open).toBe(false);

      await userEvent.keyboard('S');
      await waitForChanges();

      expect(select.open).toBe(false);
      expect(bqInput).toHaveReceivedEventTimes(0);

      await expect.poll(() => bqInput.events.length, { timeout: 3000 }).toBe(1);
      await waitForChanges();

      expect(select.open).toBe(true);
      expect(getDropdown(select).open).toBe(true);
      expect(input).toEqualAttribute('aria-expanded', 'true');
      expect(input.value).toBe('S');
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(bqInput.events[0].detail).toEqual({ value: 'S' });
    });

    it.each(['ArrowDown', 'ArrowUp'])('should keep disableSearch closed on Tab focus until %s', async (key) => {
      const { root, spyOnEvent, waitForChanges } = await render(
        <div>
          <button type="button">Before select</button>
          <bq-select disableSearch multiple={multiple} name="non-searchable-keyboard">
            <bq-option value="English">English</bq-option>
            <bq-option value="Spanish">Spanish</bq-option>
          </bq-select>
        </div>,
      );
      const select = root.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const optionValue = key === 'ArrowDown' ? 'English' : 'Spanish';
      const expectedOption = select.querySelector<HTMLBqOptionElement>(`bq-option[value="${optionValue}"]`);
      const bqInput = spyOnEvent('bqInput');
      const bqFocus = spyOnEvent('bqFocus');
      const bqBlur = spyOnEvent('bqBlur');

      await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
      await userEvent.tab();
      await waitForChanges();

      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.readOnly).toBe(true);
      expect(select.open).toBe(false);
      expect(getDropdown(select).open).toBe(false);
      expect(input).toEqualAttribute('aria-expanded', 'false');

      await userEvent.keyboard('Span');
      await waitForChanges();

      expect(input.value).toBe('');
      expect(select.open).toBe(false);
      expect(bqInput).toHaveReceivedEventTimes(0);

      await userEvent.keyboard(`{${key}}`);
      await waitForChanges();
      await waitForStable(root);

      expect(document.activeElement).toBe(expectedOption);
      expect(select.open).toBe(true);
      expect(getDropdown(select).open).toBe(true);
      expect(input).toEqualAttribute('aria-expanded', 'true');
      expect(bqFocus).toHaveReceivedEventTimes(1);
      expect(bqBlur).toHaveReceivedEventTimes(0);
    });
  });

  it('should open and expand collapsed parents when typing a nested search after Tab focus', async () => {
    const { root, waitForChanges } = await render(
      <div>
        <button type="button">Before select</button>
        <bq-select multiple name="bq-select">
          <bq-option value="frontend">
            Frontend
            <bq-option slot="options" value="framework">
              Framework
              <bq-option slot="options" value="react">
                React
              </bq-option>
              <bq-option slot="options" value="stencil">
                Stencil
              </bq-option>
            </bq-option>
          </bq-option>
          <bq-option value="backend">Backend</bq-option>
        </bq-select>
      </div>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');
    const input = getInput(select);
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const frameworkOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="framework"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const stencilOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="stencil"]');
    const backendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="backend"]');

    expect(frontendOption.expanded).toBe(false);

    await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
    await userEvent.tab();
    await waitForChanges();
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(select.open).toBe(false);

    await userEvent.keyboard('rea');
    await waitForChanges();

    expect(select.open).toBe(true);
    expect(input).toEqualAttribute('aria-expanded', 'true');
    expect(frontendOption.expanded).toBe(true);
    expect(frameworkOption.expanded).toBe(true);
    expect(getOptionExpandButtonControl(frontendOption)).toEqualAttribute('aria-expanded', 'true');
    expect(getOptionExpandButtonControl(frameworkOption)).toEqualAttribute('aria-expanded', 'true');
    expect(frontendOption.hidden).toBe(false);
    expect(frameworkOption.hidden).toBe(false);
    expect(reactOption.hidden).toBe(false);
    expect(stencilOption.hidden).toBe(true);
    expect(backendOption.hidden).toBe(true);

    setDropdownOpen(select, false);
    await waitForChanges();

    expect(frontendOption.expanded).toBe(false);
    expect(frameworkOption.expanded).toBe(false);
  });

  describe.each([false, true])('dynamic search with multiple=%s', (multiple) => {
    it('should support async option navigation and focus-leave cleanup without remounting', async () => {
      const initialValue = multiple ? ['English'] : 'English';
      const initialInputValue = multiple ? '' : 'English';
      const selectedValue = multiple ? ['English', 'Spanish'] : 'Spanish';
      const selectedInputValue = multiple ? '' : 'Spanish';
      const selectedFormValue = multiple ? 'English,Spanish' : 'Spanish';
      const { root, spyOnEvent, waitForChanges } = await render(
        <form>
          <button type="button">Outside</button>
          <bq-select
            multiple={multiple}
            name="spoken-languages"
            value={initialValue}
            onBqInput={(event) => event.preventDefault()}
          >
            <bq-option hidden value="English">
              English
            </bq-option>
          </bq-select>
        </form>,
      );
      const form = root as HTMLFormElement;
      const select = form.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const english = select.querySelector<HTMLBqOptionElement>('bq-option');
      const outside = form.querySelector<HTMLButtonElement>('button');
      const resetSearch = vi.fn(() => select.reset(select.value));
      const bqSelect = spyOnEvent('bqSelect');
      const bqBlur = spyOnEvent('bqBlur');
      const bqFocus = spyOnEvent('bqFocus');
      select.addEventListener('bqBlur', () => {
        void resetSearch();
      });

      await userEvent.click(input);
      await userEvent.fill(input, 'Spanish');
      const loading = createOption('loading', 'Loading...');
      loading.disabled = true;
      select.replaceChildren(english, loading);
      await waitForChanges();
      await waitForStable(root);

      expect(input.value).toBe('Spanish');
      expect(select.shadowRoot.activeElement).toBe(input);

      const spanish = createOption('Spanish');
      const spanishSpain = createOption('Spanish (Spain)');
      select.replaceChildren(english, spanish, spanishSpain);
      await waitForChanges();
      await waitForStable(root);

      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();

      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.ariaActiveDescendantElement).toBe(spanish);
      expect(select.open).toBe(true);
      expect(input.value).toBe('Spanish');
      expect(getInput(select)).toBe(input);
      expect(form.querySelector('bq-select')).toBe(select);
      expect(resetSearch).not.toHaveBeenCalled();
      expect(bqBlur).toHaveReceivedEventTimes(0);
      expect(bqFocus).toHaveReceivedEventTimes(1);
      expect(new FormData(form).get('spoken-languages')).toBe('English');

      await userEvent.keyboard('{ArrowDown}');
      expect(input.ariaActiveDescendantElement).toBe(spanishSpain);
      await userEvent.keyboard('{ArrowUp}');
      expect(input.ariaActiveDescendantElement).toBe(spanish);
      expect(resetSearch).not.toHaveBeenCalled();

      await userEvent.click(outside);
      await waitForChanges();
      await waitForStable(root);

      expect(resetSearch).toHaveBeenCalledTimes(1);
      expect(bqBlur).toHaveReceivedEventTimes(1);
      expect(document.activeElement).toBe(outside);
      expect(select.open).toBe(false);
      expect(input.value).toBe(initialInputValue);
      expect(new FormData(form).get('spoken-languages')).toBe('English');

      await userEvent.click(input);
      await userEvent.fill(input, 'Spanish');
      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.ariaActiveDescendantElement).toBe(spanish);
      expect(select.open).toBe(true);

      await userEvent.keyboard('{Enter}');
      await waitForChanges();
      await waitForStable(root);

      expect(select.value).toEqual(selectedValue);
      expect(input.value).toBe(selectedInputValue);
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(resetSearch).toHaveBeenCalledTimes(1);
      expect(bqFocus).toHaveReceivedEventTimes(2);
      expect(bqSelect).toHaveReceivedEventTimes(1);

      await userEvent.fill(input, 'another query');
      await userEvent.click(outside);
      await waitForChanges();
      await waitForStable(root);

      expect(resetSearch).toHaveBeenCalledTimes(2);
      expect(bqBlur).toHaveReceivedEventTimes(2);
      expect(input.value).toBe(selectedInputValue);
      expect(new FormData(form).get('spoken-languages')).toBe(selectedFormValue);
      expect(form.querySelector('bq-select')).toBe(select);
      expect(getInput(select)).toBe(input);

      await select.clear();
      await waitForChanges();
      expect(input.value).toBe('');
      expect(new FormData(form).get('spoken-languages')).toBe('');
    });

    it.each([false, true])('should preserve async search text with a committed selection=%s', async (selected) => {
      const initialValues = selected ? ['initial'] : [];
      const value = multiple ? initialValues : initialValues.join(',');
      const showLoading = (event: Event) => {
        event.preventDefault();
        const select = event.target as HTMLBqSelectElement;
        const loading = createOption('loading', 'Loading...');
        loading.disabled = true;
        select.replaceChildren(loading);
      };
      const { root, spyOnEvent, waitForChanges } = await render(
        <form>
          <bq-select multiple={multiple} name="dynamic" value={value} onBqInput={showLoading}>
            <bq-option value="initial">Initial</bq-option>
          </bq-select>
        </form>,
      );
      const form = root as HTMLFormElement;
      const select = form.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const bqInput = spyOnEvent('bqInput');
      const bqSelect = spyOnEvent('bqSelect');
      const bqClear = spyOnEvent('bqClear');

      await userEvent.click(input);
      await userEvent.fill(input, '  remote query  ');
      await waitForStable(root);

      expect(input.value).toBe('  remote query  ');
      input.setSelectionRange(3, 7);
      select.replaceChildren();
      await waitForStable(root);
      expect(input.value).toBe('  remote query  ');

      const result = createOption('remote', 'Remote result');
      select.append(createOption('initial', 'Initial updated'), result);
      await waitForChanges();
      await waitForStable(root);

      expect(getInput(select)).toBe(input);
      expect(input.value).toBe('  remote query  ');
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.selectionStart).toBe(3);
      expect(input.selectionEnd).toBe(7);
      expect(select.value).toEqual(value);
      expect(new FormData(form).get('dynamic')).toBe(selected ? 'initial' : '');
      expect(form.checkValidity()).toBe(true);
      expect(result.hidden).toBe(false);
      expect(bqInput).toHaveReceivedEventTimes(1);
      expect(bqSelect).toHaveReceivedEventTimes(0);
      expect(bqClear).toHaveReceivedEventTimes(0);
      expect(select.querySelectorAll('bq-option[selected]')).toHaveLength(initialValues.length);

      await userEvent.click(getOptionSelectionControl(result));
      await waitForStable(root);

      const selectedValues = [...initialValues, 'remote'];
      expect(input.value).toBe(multiple ? '' : 'Remote result');
      expect(select.value).toEqual(multiple ? selectedValues : 'remote');
      expect(bqSelect).toHaveReceivedEventTimes(1);
    });

    it('should preserve the latest query through appends, mutations, empty results and named slots', async () => {
      const { root } = await render(
        <bq-select multiple={multiple} name="dynamic" onBqInput={(event) => event.preventDefault()}>
          <bq-option value="initial">Initial</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);

      await userEvent.click(input);
      await userEvent.fill(input, 'older query');
      await waitForStable(root);
      await userEvent.fill(input, 'newer query');
      await waitForStable(root);
      input.setSelectionRange(2, 2);

      const olderResult = createOption('older', 'Older response');
      select.append(olderResult);
      await waitForStable(root);
      expect(input.value).toBe('newer query');

      olderResult.value = 'changed';
      await waitForStable(root);
      const label = document.createElement('span');
      label.slot = 'label';
      label.textContent = 'Dynamic label';
      select.append(label);
      await waitForStable(root);

      expect(input.value).toBe('newer query');
      expect(input.selectionStart).toBe(2);
      expect(input.selectionEnd).toBe(2);
      expect(select.shadowRoot.activeElement).toBe(input);

      const empty = createOption('empty', 'No results');
      empty.disabled = true;
      select.replaceChildren(empty);
      await waitForStable(root);
      expect(input.value).toBe('newer query');

      await userEvent.clear(input);
      await waitForStable(root);
      select.replaceChildren(createOption('restored', 'Restored'));
      await waitForStable(root);
      expect(input.value).toBe('');
    });

    it('should preserve search text when options change before the input debounce expires', async () => {
      const { root, spyOnEvent } = await render(
        <bq-select debounceTime={250} multiple={multiple} name="dynamic" onBqInput={(event) => event.preventDefault()}>
          <bq-option value="initial">Initial</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);
      const bqInput = spyOnEvent('bqInput');

      await userEvent.click(input);
      await userEvent.fill(input, 'pending query');
      expect(bqInput).toHaveReceivedEventTimes(0);
      select.replaceChildren(createOption('result', 'Result'));
      await waitForStable(root);

      expect(input.value).toBe('pending query');
      await expect.poll(() => bqInput.events.length).toBe(1);
      expect(bqInput.events[0].detail.value).toBe('pending query');
    });

    it('should clear search for reset, clear, form reset and programmatic value changes', async () => {
      const value = multiple ? ['initial'] : 'initial';
      const { root, waitForChanges } = await render(
        <form>
          <bq-select multiple={multiple} name="dynamic" value={value} onBqInput={(event) => event.preventDefault()}>
            <bq-option value="initial">Initial</bq-option>
            <bq-option value="remote">Remote</bq-option>
          </bq-select>
        </form>,
      );
      const form = root as HTMLFormElement;
      const select = form.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);

      await userEvent.click(input);
      await userEvent.fill(input, 'query');
      await waitForStable(root);
      await select.reset(select.value);
      await waitForStable(root);
      expect(input.value).toBe(multiple ? '' : 'Initial');

      await userEvent.fill(input, 'query');
      await waitForStable(root);
      select.value = multiple ? ['remote'] : 'remote';
      await waitForChanges();
      await waitForStable(root);
      expect(input.value).toBe(multiple ? '' : 'Remote');

      await userEvent.fill(input, 'query');
      await waitForStable(root);
      form.reset();
      await waitForStable(root);
      expect(input.value).toBe('');
      expect(new FormData(form).get('dynamic')).toBe('');

      await userEvent.fill(input, 'query');
      await waitForStable(root);
      await select.clear();
      await waitForStable(root);
      expect(input.value).toBe('');
    });

    it('should cancel pending search work when explicitly cleared', async () => {
      const { root, spyOnEvent } = await render(
        <bq-select debounceTime={250} multiple={multiple} name="dynamic">
          <bq-option value="initial">Initial</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);
      const bqInput = spyOnEvent('bqInput');

      await userEvent.click(input);
      await userEvent.fill(input, 'pending query');
      await select.clear();
      await sleep(300);
      await waitForStable(root);

      expect(input.value).toBe('');
      expect(select.querySelectorAll('bq-option[hidden]')).toHaveLength(0);
      expect(bqInput).toHaveReceivedEventTimes(0);
    });

    it('should retain built-in search text and filtering when options are appended', async () => {
      const { root, waitForChanges } = await render(
        <bq-select multiple={multiple} name="dynamic">
          <bq-option value="alpha">Alpha</bq-option>
          <bq-option value="beta">Beta</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);

      await userEvent.click(input);
      await userEvent.fill(input, 'alp');
      await waitForChanges();
      select.append(createOption('alpine', 'Alpine'));
      await waitForChanges();
      await waitForStable(root);

      expect(input.value).toBe('alp');
      expect(select.querySelector('bq-option[value="alpha"]')).not.toHaveAttribute('hidden');
      expect(select.querySelector('bq-option[value="beta"]')).toHaveAttribute('hidden');
    });

    it('should preserve a query after closing and blurring the input', async () => {
      const { root, setProps, waitForChanges } = await render(
        <bq-select multiple={multiple} name="dynamic" onBqInput={(event) => event.preventDefault()}>
          <bq-option value="initial">Initial</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);

      await userEvent.click(input);
      await userEvent.fill(input, 'query');
      await waitForStable(root);
      input.blur();
      await setProps({ open: false });
      select.replaceChildren(createOption('result', 'Result'));
      await waitForChanges();
      await waitForStable(root);

      expect(input.value).toBe('query');
      expect(getDropdown(select)).not.toHaveAttribute('open');
    });

    it('should end search when the selection mode changes', async () => {
      const { root, setProps } = await render(
        <bq-select
          multiple={multiple}
          name="dynamic"
          value={multiple ? ['initial'] : 'initial'}
          onBqInput={(event) => event.preventDefault()}
        >
          <bq-option value="initial">Initial</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);

      await userEvent.click(input);
      await userEvent.fill(input, 'query');
      await waitForStable(root);
      await setProps({ multiple: !multiple });
      await waitForStable(root);

      expect(input.value).toBe(multiple ? 'Initial' : '');
    });

    it('should update idle selected labels when options are replaced', async () => {
      const { root, waitForChanges } = await render(
        <bq-select multiple={multiple} name="dynamic" value={multiple ? ['initial'] : 'initial'}>
          <bq-option value="initial">Initial</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;

      select.replaceChildren(createOption('initial', 'Updated label'));
      await waitForChanges();
      await waitForStable(root);

      expect(select.querySelector('bq-option')).toHaveAttribute('selected');
      if (multiple) {
        expect(select.shadowRoot.querySelector('bq-tag')?.textContent?.trim()).toBe('Updated label');
        expect(getInput(select).value).toBe('');
      } else {
        expect(getInput(select).value).toBe('Updated label');
      }
    });
  });

  it('should restore the selected label when the same single-select option is selected again', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="dynamic" value="initial" onBqInput={(event) => event.preventDefault()}>
        <bq-option value="initial">Initial</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);

    await userEvent.click(input);
    await userEvent.fill(input, 'query');
    await waitForStable(root);
    await userEvent.click(getOptionButton(select.querySelector<HTMLBqOptionElement>('bq-option')));
    await waitForChanges();
    await waitForStable(root);

    expect(select.value).toBe('initial');
    expect(input.value).toBe('Initial');
  });

  it('should not apply stale filtering after a consumer changes value inside bqInput', async () => {
    const { root, waitForChanges } = await render(
      <bq-select
        name="dynamic"
        onBqInput={(event) => {
          (event.target as HTMLBqSelectElement).value = 'initial';
        }}
      >
        <bq-option value="initial">Initial</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);

    await userEvent.click(input);
    await userEvent.fill(input, 'unmatched query');
    await waitForChanges();
    await waitForStable(root);

    expect(input.value).toBe('Initial');
    expect(select.querySelector('bq-option')).not.toHaveAttribute('hidden');
  });

  it('should retain search through nested value normalization and slot mutations', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="dynamic" value={['child']} onBqInput={(event) => event.preventDefault()}>
        <bq-option value="child">Child</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const parent = createOption('parent', 'Parent');
    const child = createOption('child', 'Child');
    parent.append(child);

    await userEvent.click(input);
    await userEvent.fill(input, 'query');
    await waitForStable(root);
    select.replaceChildren(parent);
    await waitForStable(root);
    child.slot = 'options';
    await waitForChanges();
    await waitForStable(root);

    expect(input.value).toBe('query');
    expect(select.value).toEqual(['parent', 'child']);
    expect(input).toEqualAttribute('aria-haspopup', 'tree');
    expect(getOptionCheckbox(child)).not.toBeNull();
  });

  it('should reset nested search visibility without expanding unmatched parents', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
        <bq-option value="backend">
          Backend
          <bq-option slot="options" value="node">
            Node.js
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const backendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="backend"]');

    await userEvent.click(input);
    await userEvent.fill(input, 'rea');
    await waitForChanges();

    expect(frontendOption.expanded).toBe(true);
    expect(backendOption.expanded).toBe(false);
    expect(backendOption.hidden).toBe(true);

    await userEvent.clear(input);
    await waitForChanges();

    expect(frontendOption.hidden).toBe(false);
    expect(backendOption.hidden).toBe(false);
    expect(backendOption.expanded).toBe(false);
  });

  it('should use tree semantics for nested options', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
        <bq-option value="backend">Backend</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const optionList = select.shadowRoot?.querySelector<HTMLBqOptionListElement>('bq-option-list');
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const backendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="backend"]');

    await waitForChanges();
    await waitForStable(root);

    expect(getInput(select)).toEqualAttribute('aria-haspopup', 'tree');
    expect(optionList).toEqualAttribute('role', 'tree');
    expect(optionList).toEqualAttribute('aria-multiselectable', 'true');
    expect(frontendOption).toEqualAttribute('role', 'treeitem');
    expect(reactOption).toEqualAttribute('role', 'treeitem');
    expect(backendOption).toEqualAttribute('role', 'treeitem');
    expect(frontendOption).toEqualAttribute('tabindex', '0');
    expect(reactOption).toEqualAttribute('tabindex', '-1');
    expect(backendOption).toEqualAttribute('tabindex', '-1');
  });

  it('should expose nested checkbox states through tree items', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select" value={['frontend', 'react']}>
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
          <bq-option slot="options" value="stencil">
            Stencil
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const parentOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const childOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');

    await waitForChanges();

    expect(parentOption).toEqualAttribute('aria-checked', 'mixed');
    expect(parentOption).not.toHaveAttribute('aria-selected');
    expect(getOptionCheckbox(parentOption)).toEqualAttribute('aria-hidden', 'true');
    expect(getOptionCheckboxInput(parentOption)).toEqualAttribute('tabindex', '-1');
    expect(childOption).toEqualAttribute('aria-checked', 'true');
    expect(childOption).not.toHaveAttribute('aria-selected');
  });

  it('should open and navigate non-searchable flat options with Arrow Down and Arrow Up', async () => {
    const { root, waitForChanges } = await render(
      <bq-select disableSearch name="bq-select">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="beta">Beta</bq-option>
        <bq-option value="gamma">Gamma</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const alphaOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');
    const betaOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');

    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();

    expect(select.open).toBe(true);
    expect(document.activeElement).toBe(alphaOption);

    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();

    expect(document.activeElement).toBe(betaOption);

    await userEvent.keyboard('{ArrowUp}');
    await waitForChanges();

    expect(document.activeElement).toBe(alphaOption);
  });

  it('should skip disabled and hidden options during keyboard navigation', async () => {
    const { root, waitForChanges } = await render(
      <bq-select disableSearch name="bq-select">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option disabled value="beta">
          Beta
        </bq-option>
        <bq-option hidden value="gamma">
          Gamma
        </bq-option>
        <bq-option value="delta">Delta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const deltaOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="delta"]');

    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();
    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();

    expect(document.activeElement).toBe(deltaOption);
  });

  it.each([
    { multiple: false, enableCheckboxes: false, keepOpenOnSelect: false },
    { multiple: false, enableCheckboxes: false, keepOpenOnSelect: true },
    { multiple: true, enableCheckboxes: false, keepOpenOnSelect: false },
    { multiple: true, enableCheckboxes: false, keepOpenOnSelect: true },
    { multiple: true, enableCheckboxes: true, keepOpenOnSelect: true },
  ])('should retain search focus for flat selection: %o', async (props) => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select {...props} name="languages">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option disabled value="alpine">
          Alpine
        </bq-option>
        <bq-option id="flat-active-result" value="alps">
          Alps
        </bq-option>
        <bq-option value="beta">Beta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const alpha = select.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');
    const alps = select.querySelector<HTMLBqOptionElement>('bq-option[value="alps"]');
    const bqSelect = spyOnEvent('bqSelect');

    input.focus();
    await userEvent.keyboard('Al{ArrowDown}{ArrowDown}');
    await waitForChanges();
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(input.ariaActiveDescendantElement).toBe(alps);
    expect(alps).toHaveAttribute('data-select-active');
    expect(alpha).not.toHaveAttribute('data-select-active');
    const accessibleInput = await getInputAccessibleNode(select);
    expect(
      accessibleInput.properties.find((property) => property.name === 'activedescendant')?.value?.relatedNodes?.[0]
        ?.idref,
    ).toBe('flat-active-result');

    await userEvent.keyboard('{ArrowUp}{ArrowDown}{Enter}');
    await waitForChanges();
    await waitForStable(root);
    expect(select.value).toEqual(props.multiple ? ['alps'] : 'alps');
    expect(select.open).toBe(props.multiple || props.keepOpenOnSelect);
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(input.ariaActiveDescendantElement).toBeNull();
    expect(bqSelect).toHaveReceivedEventTimes(1);

    await userEvent.clear(input);
    await userEvent.keyboard('Be{ArrowLeft} {ArrowRight}');
    await waitForChanges();
    expect(input.value).toBe('B e');
    expect(select.shadowRoot.activeElement).toBe(input);
  });

  it.each([false, true])(
    'should return search focus after clicking a flat option with checkboxes=%s',
    async (checkboxes) => {
      const { root, waitForChanges } = await render(
        <bq-select enableCheckboxes={checkboxes} keepOpenOnSelect multiple name="languages">
          <bq-option value="alpha">Alpha</bq-option>
          <bq-option value="beta">Beta</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);
      const alpha = select.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');

      input.focus();
      await userEvent.keyboard('Al');
      await waitForChanges();
      await userEvent.click(getOptionSelectionControl(alpha));
      await waitForChanges();
      expect(select.value).toEqual(['alpha']);
      expect(select.open).toBe(true);
      expect(select.shadowRoot.activeElement).toBe(input);

      await userEvent.keyboard('Be');
      await waitForChanges();
      expect(input.value).toBe('Be');
      expect(alpha.hidden).toBe(true);
    },
  );

  it('should continue filtering after navigating flat results', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="languages">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="alps">Alps</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const alpha = select.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');
    const alps = select.querySelector<HTMLBqOptionElement>('bq-option[value="alps"]');

    input.focus();
    await userEvent.keyboard('Al{ArrowDown}');
    expect(input.ariaActiveDescendantElement).toBe(alpha);
    await userEvent.keyboard('ps');
    await waitForChanges();
    expect(input.value).toBe('Alps');
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(input.ariaActiveDescendantElement).toBeNull();
    expect(alpha.hidden).toBe(true);
    expect(alps.hidden).toBe(false);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitForChanges();
    expect(select.value).toEqual(['alps']);
  });

  it('should clear flat virtual focus when the active option is removed or filtered out', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="languages">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="beta">Beta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const alpha = select.querySelector<HTMLBqOptionElement>('bq-option[value="alpha"]');
    const beta = select.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');

    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(input.ariaActiveDescendantElement).toBe(alpha);
    await userEvent.keyboard('Be');
    await waitForChanges();
    expect(input.ariaActiveDescendantElement).toBeNull();
    expect(alpha).not.toHaveAttribute('data-select-active');
    await userEvent.keyboard('{ArrowDown}');
    expect(input.ariaActiveDescendantElement).toBe(beta);
    beta.remove();
    await waitForChanges();
    await waitForStable(root);
    expect(input.ariaActiveDescendantElement).toBeNull();
    expect(beta).not.toHaveAttribute('data-select-active');
  });

  it('should retain real flat option focus when element-reference ARIA is unavailable', async () => {
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'ariaActiveDescendantElement');
    if (!descriptor) throw new Error('Chromium does not expose ariaActiveDescendantElement');
    Reflect.deleteProperty(Element.prototype, 'ariaActiveDescendantElement');
    try {
      const { root, waitForChanges } = await render(
        <bq-select name="languages">
          <bq-option value="alpha">Alpha</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const alpha = select.querySelector<HTMLBqOptionElement>('bq-option');

      getInput(select).focus();
      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();
      expect(document.activeElement).toBe(alpha);
      expect(alpha).not.toHaveAttribute('data-select-active');
    } finally {
      Object.defineProperty(Element.prototype, 'ariaActiveDescendantElement', descriptor);
    }
  });

  it('should navigate non-searchable nested options with roving tree focus', async () => {
    const { root, waitForChanges } = await render(
      <bq-select disableSearch multiple name="bq-select">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
          <bq-option slot="options" value="stencil">
            Stencil
          </bq-option>
        </bq-option>
        <bq-option value="backend">Backend</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const stencilOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="stencil"]');
    const backendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="backend"]');

    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();

    expect(select.open).toBe(true);
    expect(document.activeElement).toBe(frontendOption);

    await userEvent.keyboard('{ArrowRight}');
    await waitForChanges();

    expect(frontendOption.expanded).toBe(true);
    expect(document.activeElement).toBe(frontendOption);

    await userEvent.keyboard('{ArrowRight}');
    await waitForChanges();

    expect(document.activeElement).toBe(reactOption);
    expect(reactOption).toEqualAttribute('tabindex', '0');
    expect(frontendOption).toEqualAttribute('tabindex', '-1');

    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();

    expect(document.activeElement).toBe(stencilOption);

    await userEvent.keyboard('{End}');
    await waitForChanges();

    expect(document.activeElement).toBe(backendOption);

    await userEvent.keyboard('{Home}');
    await waitForChanges();

    expect(document.activeElement).toBe(frontendOption);

    await userEvent.keyboard('{ArrowRight}');
    await waitForChanges();
    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();
    await userEvent.keyboard('{ArrowLeft}');
    await waitForChanges();

    expect(document.activeElement).toBe(frontendOption);

    await userEvent.keyboard('{ArrowLeft}');
    await waitForChanges();

    expect(frontendOption.expanded).toBe(false);
    expect(document.activeElement).toBe(frontendOption);
  });

  it('should navigate and select nested search results while keeping the input focused', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select keepOpenOnSelect multiple name="skills">
        <bq-option value="frontend">
          Frontend
          <bq-option id="focus-test-react" slot="options" value="react">
            React
          </bq-option>
        </bq-option>
        <bq-option value="backend">
          Backend
          <bq-option slot="options" value="java">
            Java
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const parent = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const child = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const java = root.querySelector<HTMLBqOptionElement>('bq-option[value="java"]');
    const bqSelect = spyOnEvent('bqSelect');

    input.focus();
    await userEvent.keyboard('React');
    await waitForChanges();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await waitForChanges();

    expect(select.shadowRoot.activeElement).toBe(input);
    expect(input.ariaActiveDescendantElement).toBe(child);
    expect(input.ariaControlsElements).toContain(select.shadowRoot.querySelector('bq-option-list'));
    expect(child).toHaveAttribute('data-select-active');
    expect(parent).not.toHaveAttribute('data-select-active');
    const accessibleInput = await getInputAccessibleNode(select);
    expect(
      accessibleInput.properties.find((property) => property.name === 'activedescendant')?.value?.relatedNodes?.[0]
        ?.idref,
    ).toBe('focus-test-react');
    expect(
      accessibleInput.properties.find((property) => property.name === 'controls')?.value?.relatedNodes,
    ).toHaveLength(1);

    await userEvent.keyboard('{Enter}');
    await waitForChanges();

    expect(select.open).toBe(true);
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(select.value).toEqual(['frontend', 'react']);
    expect(bqSelect).toHaveReceivedEventTimes(1);
    expect(input.ariaActiveDescendantElement).toBeNull();

    await userEvent.keyboard('Java');
    await waitForChanges();
    expect(input.value).toBe('Java');
    expect(java.hidden).toBe(false);
    expect(parent.hidden).toBe(true);
  });

  it.each(['parent', 'child'])('should return search focus after clicking a nested %s', async (target) => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select keepOpenOnSelect multiple name="skills">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const parent = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const child = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const bqSelect = spyOnEvent('bqSelect');

    input.focus();
    await userEvent.keyboard('React');
    await waitForChanges();
    await userEvent.click(getOptionSelectionControl(target === 'parent' ? parent : child));
    await waitForChanges();

    expect(select.open).toBe(true);
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(select.value).toEqual(['frontend', 'react']);
    expect(bqSelect).toHaveReceivedEventTimes(1);

    await userEvent.keyboard('next');
    await waitForChanges();
    expect(input.value).toBe('next');
  });

  it('should preserve input editing keys and allow keyboard access to tree expansion', async () => {
    const { root, waitForChanges } = await render(
      <bq-select keepOpenOnSelect multiple name="skills">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const parent = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');

    input.focus();
    await userEvent.keyboard('Reac{ArrowLeft} {ArrowRight}');
    await waitForChanges();
    expect(input.value).toBe('Rea c');
    expect(input.selectionStart).toBe(5);

    await userEvent.clear(input);
    await waitForChanges();
    const composingKey = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      composed: true,
      isComposing: true,
      key: 'ArrowDown',
    });
    input.dispatchEvent(composingKey);
    expect(composingKey.defaultPrevented).toBe(false);
    expect(input.ariaActiveDescendantElement).toBeNull();

    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();
    expect(input.ariaActiveDescendantElement).toBe(parent);

    await userEvent.tab();
    await waitForChanges();
    expect(document.activeElement).toBe(parent);
    await userEvent.keyboard('{ArrowRight}');
    await waitForChanges();
    expect(parent.expanded).toBe(true);
  });

  it('should clear virtual focus when an active result becomes unavailable', async () => {
    const { root, waitForChanges } = await render(
      <bq-select keepOpenOnSelect multiple name="skills">
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const child = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');

    input.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await waitForChanges();
    expect(input.ariaActiveDescendantElement).toBe(child);

    child.disabled = true;
    await waitForChanges();
    await waitForStable(root);
    expect(input.ariaActiveDescendantElement).toBeNull();
    expect(child).not.toHaveAttribute('data-select-active');
    expect(select.shadowRoot.activeElement).toBe(input);
  });

  it('should clear virtual focus on dismissal and not select without a visible result', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select keepOpenOnSelect multiple name="skills">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const parent = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const bqSelect = spyOnEvent('bqSelect');

    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitForChanges();
    expect(input.ariaActiveDescendantElement).toBe(parent);

    await userEvent.keyboard('{Escape}');
    await waitForChanges();
    expect(select.open).toBe(false);
    expect(input.ariaActiveDescendantElement).toBeNull();
    expect(parent).not.toHaveAttribute('data-select-active');
    expect(select.shadowRoot.activeElement).toBe(input);

    await userEvent.keyboard('unmatched{ArrowDown}{Enter}');
    await waitForChanges();
    expect(input.ariaActiveDescendantElement).toBeNull();
    expect(bqSelect).toHaveReceivedEventTimes(0);
    expect(select.shadowRoot.activeElement).toBe(input);
  });

  it('should retain real tree focus when element-reference ARIA is unavailable', async () => {
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'ariaActiveDescendantElement');
    if (!descriptor) throw new Error('Chromium does not expose ariaActiveDescendantElement');
    Reflect.deleteProperty(Element.prototype, 'ariaActiveDescendantElement');
    try {
      const { root, waitForChanges } = await render(
        <bq-select multiple name="skills">
          <bq-option value="frontend">
            Frontend
            <bq-option slot="options" value="react">
              React
            </bq-option>
          </bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const input = getInput(select);
      const parent = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');

      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();
      expect(document.activeElement).toBe(parent);
      expect(parent).not.toHaveAttribute('data-select-active');
    } finally {
      Object.defineProperty(Element.prototype, 'ariaActiveDescendantElement', descriptor);
    }
  });

  it('should scroll the active nested option into view without closing the panel', async () => {
    const { root, waitForChanges } = await render(
      <bq-select keepOpenOnSelect multiple name="skills" panelHeight="100px">
        <bq-option expanded value="parent">
          Parent
          <bq-option slot="options" value="one">
            One
          </bq-option>
          <bq-option slot="options" value="two">
            Two
          </bq-option>
          <bq-option slot="options" value="three">
            Three
          </bq-option>
          <bq-option slot="options" value="four">
            Four
          </bq-option>
          <bq-option slot="options" value="five">
            Five
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const last = root.querySelector<HTMLBqOptionElement>('bq-option[value="five"]');
    const panel = getDropdown(select)
      .shadowRoot.querySelector<HTMLBqPanelElement>('bq-panel')
      .shadowRoot.querySelector<HTMLElement>('[part="panel"]');

    input.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    await waitForChanges();
    await waitForStable(root);
    expect(select.open).toBe(true);
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(input.ariaActiveDescendantElement).toBe(last);
    expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(panel.getBoundingClientRect().bottom + 1);
  });

  it.each(['pointer', 'keyboard'])(
    'should reveal expanded children with %s without scrolling the page',
    async (method) => {
      const { root, waitForChanges, spyOnEvent } = await render(
        <bq-select multiple name="bq-select" panelHeight="150px">
          {Array.from({ length: 8 }, (_, index) => (
            <bq-option value={`before-${index}`}>Before {index}</bq-option>
          ))}
          <bq-option value="parent">
            Parent
            <bq-option slot="options" value="child-1">
              First child
            </bq-option>
            <bq-option slot="options" value="child-2">
              Second child
            </bq-option>
          </bq-option>
          {Array.from({ length: 6 }, (_, index) => (
            <bq-option value={`after-${index}`}>After {index}</bq-option>
          ))}
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;
      const parent = select.querySelector<HTMLBqOptionElement>('bq-option[value="parent"]');
      const child = select.querySelector<HTMLBqOptionElement>('bq-option[value="child-2"]');
      const selectEvent = spyOnEvent('bqSelect');
      select.open = true;
      await waitForChanges();
      await waitForStable(select);

      const panel = getOptionsPanel(select);
      const row = getOptionRow(parent);
      const panelTop = () => panel.getBoundingClientRect().top + panel.clientTop;
      if (method === 'keyboard') {
        const input = getInput(select);
        input.focus();
        await userEvent.keyboard('{ArrowDown}'.repeat(9));
        await waitForChanges();
        expect(input.ariaActiveDescendantElement).toBe(parent);
        await userEvent.tab();
        expect(document.activeElement).toBe(parent);
      }

      panel.scrollTop += row.getBoundingClientRect().bottom - (panelTop() + panel.clientHeight) + 1;
      const initialScroll = panel.scrollTop;
      const pageScroll = window.scrollY;

      if (method === 'pointer') {
        await userEvent.click(getOptionExpandButtonControl(parent));
      } else {
        await userEvent.keyboard('{ArrowRight}');
      }
      await waitForChanges();
      await waitForReveal();

      const bottom = panelTop() + panel.clientHeight;
      expect(panel.scrollTop).toBeGreaterThan(initialScroll);
      expect(getOptionRow(child).getBoundingClientRect().bottom).toBeLessThanOrEqual(bottom + 1);
      expect(getOptionRow(child).getBoundingClientRect().bottom).toBeGreaterThanOrEqual(bottom - 1);
      expect(getOptionRow(parent).getBoundingClientRect().top).toBeGreaterThanOrEqual(panelTop() - 1);
      expect(window.scrollY).toBe(pageScroll);
      expect(select.open).toBe(true);
      expect(selectEvent).toHaveReceivedEventTimes(0);
      if (method === 'keyboard') expect(document.activeElement).toBe(parent);
    },
  );

  it('should not scroll when expanded children are already visible or expanded programmatically', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select" panelHeight="300px">
        <bq-option value="parent">
          Parent
          <bq-option slot="options" value="child">
            Child
          </bq-option>
        </bq-option>
        {Array.from({ length: 12 }, (_, index) => (
          <bq-option value={`after-${index}`}>After {index}</bq-option>
        ))}
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parent = select.querySelector<HTMLBqOptionElement>('bq-option[value="parent"]');
    select.open = true;
    await waitForChanges();
    await waitForStable(select);
    const panel = getOptionsPanel(select);

    await userEvent.click(getOptionExpandButtonControl(parent));
    await waitForChanges();
    await waitForReveal();
    expect(panel.scrollTop).toBe(0);

    parent.expanded = false;
    await waitForChanges();
    panel.style.overflowAnchor = 'none';
    panel.scrollTop = 100;
    const initialScroll = panel.scrollTop;
    parent.expanded = true;
    await waitForChanges();
    await waitForReveal();
    expect(panel.scrollTop).toBe(initialScroll);
  });

  it('should reveal the first visible child of an oversized branch while keeping its parent visible', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select" panelHeight="150px">
        {Array.from({ length: 8 }, (_, index) => (
          <bq-option value={`before-${index}`}>Before {index}</bq-option>
        ))}
        <bq-option value="parent">
          Parent
          <bq-option expanded hidden slot="options" value="hidden">
            Hidden child
            <bq-option slot="options" value="hidden-grandchild">
              Hidden grandchild
            </bq-option>
          </bq-option>
          {Array.from({ length: 10 }, (_, index) => (
            <bq-option disabled={index === 0} slot="options" value={`child-${index}`}>
              Child {index}
            </bq-option>
          ))}
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parent = select.querySelector<HTMLBqOptionElement>('bq-option[value="parent"]');
    const child = select.querySelector<HTMLBqOptionElement>('bq-option[value="child-0"]');
    select.open = true;
    await waitForChanges();
    await waitForStable(select);
    const panel = getOptionsPanel(select);
    const panelTop = () => panel.getBoundingClientRect().top + panel.clientTop;
    panel.scrollTop += getOptionRow(parent).getBoundingClientRect().bottom - (panelTop() + panel.clientHeight) + 1;
    const initialScroll = panel.scrollTop;
    await userEvent.click(getOptionExpandButtonControl(parent));
    await waitForChanges();
    await waitForReveal();
    expect(panel.scrollTop).toBeGreaterThan(initialScroll);
    expect(getOptionRow(parent).getBoundingClientRect().top).toBeGreaterThanOrEqual(panelTop() - 1);
    expect(getOptionRow(child).getBoundingClientRect().bottom).toBeLessThanOrEqual(panelTop() + panel.clientHeight + 1);
    expect(select.open).toBe(true);
  });

  it('should include already-expanded descendants when revealing a branch that fits', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select" panelHeight="250px">
        {Array.from({ length: 10 }, (_, index) => (
          <bq-option value={`before-${index}`}>Before {index}</bq-option>
        ))}
        <bq-option value="parent">
          Parent
          <bq-option expanded slot="options" value="child">
            Child
            <bq-option slot="options" value="grandchild">
              Grandchild
            </bq-option>
          </bq-option>
        </bq-option>
        {Array.from({ length: 6 }, (_, index) => (
          <bq-option value={`after-${index}`}>After {index}</bq-option>
        ))}
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parent = select.querySelector<HTMLBqOptionElement>('bq-option[value="parent"]');
    const grandchild = select.querySelector<HTMLBqOptionElement>('bq-option[value="grandchild"]');
    select.open = true;
    await waitForChanges();
    await waitForStable(select);
    const panel = getOptionsPanel(select);
    const viewportTop = () => panel.getBoundingClientRect().top + panel.clientTop;
    panel.scrollTop += getOptionRow(parent).getBoundingClientRect().bottom - (viewportTop() + panel.clientHeight) + 1;
    const initialScroll = panel.scrollTop;

    await userEvent.click(getOptionExpandButtonControl(parent));
    await waitForChanges();
    await waitForReveal();
    expect(panel.scrollTop).toBeGreaterThan(initialScroll);
    expect(getOptionRow(parent).getBoundingClientRect().top).toBeGreaterThanOrEqual(viewportTop() - 1);
    expect(getOptionRow(grandchild).getBoundingClientRect().bottom).toBeLessThanOrEqual(
      viewportTop() + panel.clientHeight + 1,
    );
  });

  it('should not schedule a reveal for search-driven expansion', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select" panelHeight="150px">
        {Array.from({ length: 8 }, (_, index) => (
          <bq-option value={`before-${index}`}>Before {index}</bq-option>
        ))}
        <bq-option value="parent">
          Parent
          <bq-option slot="options" value="needle">
            Needle
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parent = select.querySelector<HTMLBqOptionElement>('bq-option[value="parent"]');
    select.open = true;
    await waitForChanges();
    await waitForStable(select);
    const panel = getOptionsPanel(select);
    const scrollSetter = vi.spyOn(panel, 'scrollTop', 'set');

    await userEvent.fill(getInput(select), 'Needle');
    await waitForChanges();
    await waitForReveal();
    expect(parent.expanded).toBe(true);
    expect(scrollSetter).not.toHaveBeenCalled();
  });

  it('should discard a pending reveal when the option collapses', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select" panelHeight="150px">
        {Array.from({ length: 8 }, (_, index) => (
          <bq-option value={`before-${index}`}>Before {index}</bq-option>
        ))}
        <bq-option value="parent">
          Parent
          <bq-option slot="options" value="child">
            Child
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parent = select.querySelector<HTMLBqOptionElement>('bq-option[value="parent"]');
    select.open = true;
    await waitForChanges();
    await waitForStable(select);
    const panel = getOptionsPanel(select);
    const scrollSetter = vi.spyOn(panel, 'scrollTop', 'set');

    parent.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    parent.expanded = false;
    await waitForChanges();
    await waitForReveal();
    expect(scrollSetter).not.toHaveBeenCalled();
  });

  it('should cascade nested parent selection without selecting on expand', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select multiple name="bq-select" keepOpenOnSelect>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const bqSelect = spyOnEvent('bqSelect');

    await userEvent.click(getControl(select));
    await waitForChanges();

    await userEvent.click(getOptionExpandButtonControl(frontendOption));
    await waitForChanges();

    expect(bqSelect).toHaveReceivedEventTimes(0);
    expect(select.value).toEqual([]);

    await userEvent.click(getOptionSelectionControl(frontendOption));
    await waitForChanges();

    expect(frontendOption).toHaveAttribute('selected');
    expect(reactOption).toHaveAttribute('selected');
    expect(select.value).toEqual(['frontend', 'react']);
    expect(bqSelect).toHaveReceivedEventTimes(1);

    await userEvent.click(getOptionExpandButtonControl(frontendOption));
    await waitForChanges();

    expect(bqSelect).toHaveReceivedEventTimes(1);

    await userEvent.click(getOptionSelectionControl(frontendOption));
    await waitForChanges();

    expect(frontendOption).not.toHaveAttribute('selected');
    expect(reactOption).not.toHaveAttribute('selected');
    expect(select.value).toEqual([]);
    expect(bqSelect).toHaveReceivedEventTimes(2);
  });

  it('should preserve cascading and expansion when clicking nested row padding', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select multiple name="skills" keepOpenOnSelect>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
          <bq-option slot="options" value="stencil">
            Stencil
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parent = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const child = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const bqSelect = spyOnEvent('bqSelect');

    await userEvent.click(getControl(select));
    await waitForChanges();
    await waitForStable(root);

    for (const [index, option] of [parent, child].entries()) {
      const row = option.shadowRoot.querySelector<HTMLElement>('[part="item"]');
      const rect = row.getBoundingClientRect();
      const position = { x: 2, y: rect.height / 2 };
      expect(option.shadowRoot.elementFromPoint(rect.left + position.x, rect.top + position.y)).toBe(row);
      await userEvent.click(row, { position });
      await waitForChanges();

      expect(bqSelect).toHaveReceivedEventTimes(index + 1);
      expect(bqSelect.events[index].detail.item).toBe(option);
      expect(select.shadowRoot.activeElement).toBe(getInput(select));
    }

    expect(select.value).toEqual(['frontend', 'stencil']);
    expect(getOptionCheckboxInput(parent).indeterminate).toBe(true);
    expect(bqSelect.events[1].detail.selectionTree).toEqual([
      { value: 'frontend', children: [{ value: 'stencil', children: [] }] },
    ]);

    await userEvent.click(getOptionExpandButtonControl(parent));
    await waitForChanges();

    expect(parent.expanded).toBe(false);
    expect(select.value).toEqual(['frontend', 'stencil']);
    expect(bqSelect).toHaveReceivedEventTimes(2);
  });

  it('should keep expanded nested option summaries current after reordering', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="skills" keepOpenOnSelect>
        <bq-option expanded value="other">
          Other
          <bq-option slot="options" value="other-child">
            Other child
          </bq-option>
        </bq-option>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
          <bq-option slot="options" value="stencil">
            Stencil
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const other = root.querySelector<HTMLBqOptionElement>('bq-option[value="other"]');
    const parent = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const react = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const stencil = root.querySelector<HTMLBqOptionElement>('bq-option[value="stencil"]');

    await userEvent.click(getControl(select));
    await userEvent.click(getOptionCheckboxBase(parent));
    await waitForChanges();
    expect(getOptionSelectionSummary(parent)).toHaveTextContent('All selected');

    select.insertBefore(parent, other);
    await waitForChanges();
    await waitForStable(root);
    expect(select.firstElementChild).toBe(parent);
    expect(parent.expanded).toBe(true);
    expect(other.expanded).toBe(true);

    await userEvent.click(getOptionCheckboxBase(stencil));
    await waitForChanges();
    expect(getOptionSelectionSummary(parent)).toHaveTextContent('1 selected');

    await userEvent.click(getOptionCheckboxBase(react));
    await waitForChanges();
    expect(getOptionSelectionSummary(parent)).toBeNull();
    expect(parent.expanded).toBe(true);
  });

  it('should select ancestors, expose indeterminate state, and emit the nested selection tree', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select multiple name="skills" keepOpenOnSelect>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
          <bq-option slot="options" value="stencil">
            Stencil
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const stencilOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="stencil"]');
    const bqSelect = spyOnEvent('bqSelect');

    await userEvent.click(getControl(select));
    await userEvent.click(getOptionCheckboxBase(reactOption));
    await waitForChanges();

    expect(select.value).toEqual(['frontend', 'react']);
    expect(frontendOption).toHaveAttribute('selected');
    expect(getOptionCheckboxInput(frontendOption)?.indeterminate).toBe(true);
    expect(getOptionCheckboxInput(frontendOption)).toEqualAttribute('aria-checked', 'mixed');
    expect(getOptionSelectionSummary(frontendOption)).toHaveTextContent('1 selected');
    expect(select.shadowRoot?.querySelectorAll('bq-tag')).toHaveLength(1);
    expect(select.shadowRoot?.querySelector('bq-tag')?.textContent).toContain('Frontend (1)');
    expect(bqSelect.events[0].detail.value).toEqual(['frontend', 'react']);
    expect(bqSelect.events[0].detail.selectionTree).toEqual([
      { children: [{ children: [], value: 'react' }], value: 'frontend' },
    ]);

    await userEvent.click(getOptionCheckboxBase(frontendOption));
    await waitForChanges();

    expect(select.value).toEqual(['frontend', 'react', 'stencil']);
    expect(stencilOption).toHaveAttribute('selected');
    expect(getOptionCheckboxInput(frontendOption)?.checked).toBe(true);
    expect(getOptionCheckboxInput(frontendOption)?.indeterminate).toBe(false);
    expect(getOptionSelectionSummary(frontendOption)).toHaveTextContent('All selected');
    expect(select.shadowRoot?.querySelectorAll('bq-tag')).toHaveLength(1);
    expect(select.shadowRoot?.querySelector('bq-tag')?.textContent).toContain('Frontend');
    expect(select.shadowRoot?.querySelector('bq-tag')?.textContent).not.toContain('(');
    expect(bqSelect.events[1].detail.selectionTree).toEqual([
      {
        children: [
          { children: [], value: 'react' },
          { children: [], value: 'stencil' },
        ],
        value: 'frontend',
      },
    ]);

    await userEvent.click(getOptionCheckboxBase(stencilOption));
    await waitForChanges();

    expect(select.value).toEqual(['frontend', 'react']);
    expect(getOptionCheckboxInput(frontendOption)?.checked).toBe(false);
    expect(getOptionCheckboxInput(frontendOption)?.indeterminate).toBe(true);

    await userEvent.click(getOptionCheckboxBase(reactOption));
    await waitForChanges();

    expect(select.value).toEqual([]);
    expect(frontendOption).not.toHaveAttribute('selected');
    expect(getOptionCheckboxInput(frontendOption)?.checked).toBe(false);
    expect(getOptionCheckboxInput(frontendOption)?.indeterminate).toBe(false);
    expect(bqSelect.events.at(-1)?.detail.selectionTree).toEqual([]);
  });

  it('should cascade selections and emit the selection tree across three nesting levels', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select multiple name="skills" keepOpenOnSelect>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option expanded slot="options" value="frameworks">
            Frameworks
            <bq-option slot="options" value="react">
              React
            </bq-option>
            <bq-option slot="options" value="stencil">
              Stencil
            </bq-option>
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const frameworksOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frameworks"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const bqSelect = spyOnEvent('bqSelect');

    await userEvent.click(getControl(select));
    await userEvent.click(getOptionCheckboxBase(reactOption));
    await waitForChanges();

    expect(select.value).toEqual(['frontend', 'frameworks', 'react']);
    expect(getOptionCheckboxInput(frontendOption)?.indeterminate).toBe(true);
    expect(getOptionCheckboxInput(frameworksOption)?.indeterminate).toBe(true);
    expect(bqSelect.events[0].detail.selectionTree).toEqual([
      {
        children: [
          {
            children: [{ children: [], value: 'react' }],
            value: 'frameworks',
          },
        ],
        value: 'frontend',
      },
    ]);

    await userEvent.click(getOptionCheckboxBase(frameworksOption));
    await waitForChanges();

    expect(select.value).toEqual(['frontend', 'frameworks', 'react', 'stencil']);
    expect(getOptionCheckboxInput(frontendOption)?.checked).toBe(true);
    expect(getOptionCheckboxInput(frameworksOption)?.checked).toBe(true);
    expect(bqSelect.events[1].detail.selectionTree).toEqual([
      {
        children: [
          {
            children: [
              { children: [], value: 'react' },
              { children: [], value: 'stencil' },
            ],
            value: 'frameworks',
          },
        ],
        value: 'frontend',
      },
    ]);
  });

  it('should not cascade selection to disabled or hidden nested options', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="skills" keepOpenOnSelect>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
          <bq-option disabled slot="options" value="legacy">
            Legacy
          </bq-option>
          <bq-option hidden slot="options" value="private">
            Private
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const legacyOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="legacy"]');
    const privateOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="private"]');

    await userEvent.click(getControl(select));
    await userEvent.click(getOptionCheckboxBase(frontendOption));
    await waitForChanges();

    expect(select.value).toEqual(['frontend', 'react']);
    expect(reactOption).toHaveAttribute('selected');
    expect(legacyOption).not.toHaveAttribute('selected');
    expect(privateOption).not.toHaveAttribute('selected');
  });

  it('should synchronize nested external values, resets, clears, and tag removal', async () => {
    const { root, setProps, spyOnEvent, waitForChanges } = await render(
      <bq-select multiple name="skills" value={['react']}>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
          <bq-option slot="options" value="stencil">
            Stencil
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const bqSelect = spyOnEvent('bqSelect');

    await waitForChanges();
    expect(select.value).toEqual(['frontend', 'react']);

    await setProps({ value: ['frontend', 'react', 'stencil'] });
    await waitForChanges();
    await select.reset(['react']);
    await waitForChanges();
    expect(select.value).toEqual(['frontend', 'react']);

    const frontendTag = Array.from(select.shadowRoot?.querySelectorAll<HTMLBqTagElement>('bq-tag') ?? []).find((tag) =>
      tag.textContent?.includes('Frontend'),
    );
    const closeButton = frontendTag?.shadowRoot?.querySelector<HTMLElement>('[part="btn-close"]');

    expect(frontendTag).toBeDefined();
    expect(closeButton).not.toBeNull();
    await userEvent.click(closeButton);
    await waitForChanges();

    expect(select.value).toEqual([]);
    expect(bqSelect.events.at(-1)?.detail.selectionTree).toEqual([]);

    await select.clear();
    await waitForChanges();
    expect(select.value).toEqual([]);
  });

  it('should clear nested selection state when its form resets', async () => {
    const { waitForChanges } = await render(
      <form>
        <bq-select multiple name="skills" value={['react']}>
          <bq-option expanded value="frontend">
            Frontend
            <bq-option slot="options" value="react">
              React
            </bq-option>
          </bq-option>
        </bq-select>
      </form>,
    );
    const form = document.querySelector('form') as HTMLFormElement;
    const select = form.querySelector<HTMLBqSelectElement>('bq-select');

    await waitForChanges();
    expect(select.value).toEqual(['frontend', 'react']);

    form.reset();
    await waitForChanges();

    expect(select.value).toEqual([]);
    expect(form.querySelectorAll('bq-option[selected]')).toHaveLength(0);
  });

  it('should select the focused nested child with Enter and Space and select its parent', async () => {
    const { root, setProps, spyOnEvent, waitForChanges } = await render(
      <bq-select multiple name="bq-select" keepOpenOnSelect>
        <bq-option expanded value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const bqSelect = spyOnEvent('bqSelect');

    await userEvent.click(getControl(select));
    await waitForChanges();

    reactOption.focus();
    await userEvent.keyboard('{Enter}');
    await waitForChanges();

    expect(frontendOption).toHaveAttribute('selected');
    expect(reactOption).toHaveAttribute('selected');
    expect(select.shadowRoot.activeElement).toBe(getInput(select));
    expect(bqSelect).toHaveReceivedEventTimes(1);

    await setProps({ value: [] });
    await waitForChanges();
    reactOption.focus();
    await userEvent.keyboard(' ');
    await waitForChanges();

    expect(frontendOption).toHaveAttribute('selected');
    expect(reactOption).toHaveAttribute('selected');
    expect(select.shadowRoot.activeElement).toBe(getInput(select));
    expect(bqSelect).toHaveReceivedEventTimes(2);
  });

  it('should retain search expansion for a selected descendant unless the user collapses it', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select" value={['react']}>
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');

    await waitForStable(root);
    await userEvent.click(input);
    await userEvent.fill(input, 'rea');
    await waitForChanges();

    expect(reactOption.selected).toBe(true);
    expect(frontendOption.expanded).toBe(true);

    setDropdownOpen(select, false);
    await waitForChanges();

    expect(frontendOption.expanded).toBe(true);

    setDropdownOpen(select, true);
    await waitForChanges();
    await userEvent.click(getOptionExpandButtonControl(frontendOption));
    await waitForStable(root);
    setDropdownOpen(select, false);
    await waitForChanges();

    expect(frontendOption.expanded).toBe(false);
  });

  it('should render nested markup as flat options in single select mode', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" value="react">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
        <bq-option value="backend">Backend</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parentOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const childOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    const optionList = select.shadowRoot?.querySelector<HTMLBqOptionListElement>('bq-option-list');
    const bqSelect = spyOnEvent('bqSelect');

    await waitForChanges();
    await waitForStable(root);

    expect(select.value).toBe('');
    expect(getInput(select)).toEqualAttribute('aria-haspopup', 'listbox');
    expect(optionList).toEqualAttribute('role', 'listbox');
    expect(parentOption).toEqualAttribute('role', 'option');
    expect(parentOption).toEqualAttribute('aria-selected', 'false');
    expect(getOptionExpandButton(parentOption)).toBeNull();
    expect(parentOption.shadowRoot?.querySelector('[part="options"]')).toBeNull();
    expect(childOption).not.toHaveAttribute('selected');

    await userEvent.click(getControl(select));
    await userEvent.click(getOptionSelectionControl(parentOption));
    await waitForChanges();

    expect(select.value).toBe('frontend');
    expect(bqSelect).toHaveReceivedEventTimes(1);
  });

  it('should warn once when nested options are used without multiple', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const nestedOptionsWarning =
      '[BqSelect] Nested options require `multiple` to be enabled. Nested descendants are unavailable.';
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );

    await waitForChanges();
    await setProps({ value: 'react' });
    await waitForChanges();

    expect(root).toEqualAttribute('value', '');
    expect(warn.mock.calls.filter(([message]) => message === nestedOptionsWarning)).toHaveLength(1);
  });

  it('should report duplicate nested option values once, including dynamically added options', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select">
        <bq-option value="javascript">
          JavaScript
          <bq-option slot="options" value="javascript:beginner">
            Beginner
          </bq-option>
        </bq-option>
        <bq-option value="react">
          React
          <bq-option slot="options" value="react:beginner">
            Beginner
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const reactOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');
    await waitForChanges();

    const duplicateOption = document.createElement('bq-option');
    duplicateOption.slot = 'options';
    duplicateOption.value = 'javascript:beginner';
    reactOption.append(duplicateOption);
    await waitForChanges();

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      '[BqSelect] Duplicate option value "javascript:beginner" detected. Option values must be unique within a nested select.',
    );

    const uniqueOption = document.createElement('bq-option');
    uniqueOption.slot = 'options';
    uniqueOption.value = 'react:advanced';
    reactOption.append(uniqueOption);
    await waitForChanges();

    expect(error).toHaveBeenCalledTimes(1);

    uniqueOption.value = 'javascript';
    await waitForChanges();

    expect(error).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenLastCalledWith(
      '[BqSelect] Duplicate option value "javascript" detected. Option values must be unique within a nested select.',
    );
  });

  it('should clear nested selections when changing from multiple to single select', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select multiple name="bq-select" value={['react']}>
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const parentOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');
    const childOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="react"]');

    await waitForStable(root);
    expect(childOption).toHaveAttribute('selected');

    await setProps({ multiple: false });
    await waitForChanges();

    expect(select.value).toBe('');
    expect(parentOption).toEqualAttribute('role', 'option');
    expect(getOptionExpandButton(parentOption)).toBeNull();
    expect(childOption).not.toHaveAttribute('selected');

    await setProps({ multiple: true, value: ['react'] });
    await waitForChanges();

    expect(parentOption).toEqualAttribute('role', 'treeitem');
    expect(childOption).toHaveAttribute('selected');
  });

  it('should preserve a user expansion after search closes', async () => {
    const { root, waitForChanges } = await render(
      <bq-select multiple name="bq-select">
        <bq-option value="frontend">
          Frontend
          <bq-option slot="options" value="react">
            React
          </bq-option>
        </bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const frontendOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="frontend"]');

    await userEvent.click(input);
    await userEvent.fill(input, 'rea');
    await waitForChanges();
    await userEvent.click(getOptionExpandButtonControl(frontendOption));
    await waitForStable(root);
    await userEvent.click(getOptionExpandButtonControl(frontendOption));
    await waitForStable(root);
    setDropdownOpen(select, false);
    await waitForChanges();

    expect(frontendOption.expanded).toBe(true);
  });

  it('should disable typing while allowing option selection when disableSearch is true', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" disableSearch value="alpha">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="beta">Beta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const betaOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');
    const bqInput = spyOnEvent('bqInput');

    expect(input.readOnly).toBe(true);

    await userEvent.click(input);
    await userEvent.keyboard('bet');
    await waitForChanges();

    expect(input.value).toBe('Alpha');
    expect(bqInput).toHaveReceivedEventTimes(0);
    expect(root.querySelectorAll('bq-option[hidden]')).toHaveLength(0);
    expect(getDropdown(select)).toHaveAttribute('open');

    input.setSelectionRange(0, input.value.length);
    await userEvent.click(getOptionButton(betaOption));
    await waitForChanges();

    expect(betaOption).toHaveAttribute('selected');
    expect(select.value).toBe('beta');
    expect(input.value).toBe('Beta');
    expect(input.selectionStart).toBe(input.value.length);
    expect(input.selectionEnd).toBe(input.value.length);
    expect(select.shadowRoot.activeElement).toBe(input);
  });

  it('should collapse the selection after keyboard selection when readonly', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select" readonly value="alpha">
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="beta">Beta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);
    const betaOption = root.querySelector<HTMLBqOptionElement>('bq-option[value="beta"]');

    await userEvent.click(getControl(select));
    await waitForChanges();

    input.setSelectionRange(0, input.value.length);
    const betaButton = getOptionButton(betaOption);
    betaButton.focus();
    betaButton.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, composed: true, key: 'Enter' }));
    await waitForChanges();

    expect(input.value).toBe('Beta');
    expect(input.selectionStart).toBe(input.value.length);
    expect(input.selectionEnd).toBe(input.value.length);
    expect(select.shadowRoot.activeElement).toBe(input);

    await userEvent.click(input);
    await waitForChanges();

    expect(getDropdown(select)).toHaveAttribute('open');
    expect(input.selectionStart).toBe(input.value.length);
    expect(input.selectionEnd).toBe(input.value.length);

    input.setSelectionRange(0, input.value.length);
    await userEvent.click(input);
    await waitForChanges();

    expect(getDropdown(select)).not.toHaveAttribute('open');
    expect(input.selectionStart).toBe(input.value.length);
    expect(input.selectionEnd).toBe(input.value.length);
  });

  it('should collapse retained selection whenever a readonly input receives focus', async () => {
    const { root, waitForChanges } = await render(
      <div>
        <button type="button">Before select</button>
        <bq-select name="bq-select" readonly value="alpha" />
      </div>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');
    const input = getInput(select);

    input.setSelectionRange(0, input.value.length);
    input.focus();
    await waitForChanges();

    expect(select.shadowRoot.activeElement).toBe(input);
    expect(input.selectionStart).toBe(input.value.length);
    expect(input.selectionEnd).toBe(input.value.length);

    input.blur();
    root.querySelector('button').focus();
    input.setSelectionRange(0, input.value.length);
    await userEvent.tab();
    await waitForChanges();

    expect(select.shadowRoot.activeElement).toBe(input);
    expect(input.selectionStart).toBe(input.value.length);
    expect(input.selectionEnd).toBe(input.value.length);
  });

  it('should preserve native selection for searchable inputs', async () => {
    const { root } = await render(<bq-select name="bq-select" value="alpha" />);
    const select = root as HTMLBqSelectElement;
    const input = getInput(select);

    input.focus();
    input.setSelectionRange(0, input.value.length);
    input.dispatchEvent(new Event('select', { bubbles: true }));

    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(input.value.length);
  });

  it('should hide the clear button when disableClear is true', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select" disableClear value="2">
        <bq-option value="2">Option 2</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForChanges();

    expect(select.shadowRoot?.querySelector('[part="clear-btn"]')).toBeNull();
  });

  it('should apply validation status classes', async () => {
    const { root } = await render(
      <bq-select name="bq-select" validationStatus="error">
        <span slot="helper-text">Helper text</span>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForStable(root);

    expect(getControl(select)).toHaveClass('validation-error');
    expect(getHelperText(select)).toHaveClass('validation-error');
  });

  it('should render placeholder and readonly attributes', async () => {
    const { root } = await render(<bq-select name="bq-select" placeholder="Choose one" readonly />);
    const select = root as HTMLBqSelectElement;

    const input = getInput(select);

    expect(input.placeholder).toBe('Choose one');
    expect(input.readOnly).toBe(true);
  });

  it('should stay open after selection when keepOpenOnSelect is true', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select" keepOpenOnSelect>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const option = root.querySelector('bq-option[value="2"]') as HTMLBqOptionElement;

    await userEvent.click(getControl(select));
    await waitForChanges();
    await userEvent.click(getOptionButton(option));
    await waitForChanges();

    expect(getDropdown(select)).toHaveAttribute('open');
  });

  it('should render overflow tag when maxTagsVisible is exceeded', async () => {
    const { root, setProps } = await render(
      <bq-select name="bq-select" maxTagsVisible={1} multiple>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await setProps({ value: ['1', '2', '3'] });

    const displayTags = select.shadowRoot?.querySelectorAll('bq-tag') ?? [];

    expect(displayTags).toHaveLength(2);
    expect(displayTags[0].textContent?.trim()).toContain('Option 1');
    expect(displayTags[1].textContent?.trim()).toContain('+2');
  });

  it('should participate in forms and reset to an empty value', async () => {
    const { waitForChanges } = await render(
      <form>
        <bq-select name="country" required value="2">
          <bq-option value="1">Option 1</bq-option>
          <bq-option value="2">Option 2</bq-option>
        </bq-select>
      </form>,
    );

    const form = document.querySelector('form') as HTMLFormElement;
    const select = form.querySelector('bq-select') as HTMLBqSelectElement;

    await waitForChanges();

    expect(new FormData(form).get('country')).toBe('2');
    expect(form.checkValidity()).toBe(true);

    await select.clear();
    await waitForChanges();

    expect(new FormData(form).get('country')).toBe('');

    form.reset();
    await waitForChanges();

    expect(select.value).toBe('');
    expect(getInput(select).value).toBe('');
  });

  it('should remove multiple tags one at a time when backspace is pressed repeatedly', async () => {
    const { root, setProps, waitForChanges } = await render(
      <bq-select name="bq-select" multiple>
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
        <bq-option value="3">Option 3</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await setProps({ value: ['1', '2', '3'] });

    const input = getInput(select);
    await userEvent.click(input);
    await userEvent.keyboard('{Backspace}{Backspace}');
    await waitForChanges();

    const displayTags = select.shadowRoot?.querySelectorAll('bq-tag') ?? [];

    expect(root.querySelectorAll('bq-option[selected]')).toHaveLength(1);
    expect(displayTags[0].textContent?.trim()).toContain('Option 1');
  });

  it('should not throw when backspace is pressed with no selected options', async () => {
    const { root } = await render(
      <bq-select name="bq-select" multiple>
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    const input = getInput(select);

    await userEvent.click(input);
    await userEvent.keyboard('{Backspace}');

    expect(root.querySelectorAll('bq-option[selected]')).toHaveLength(0);
  });

  it('should close the panel when Escape is pressed', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select">
        <bq-option value="1">Option 1</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await userEvent.click(getControl(select));
    await waitForChanges();

    expect(getDropdown(select)).toHaveAttribute('open');

    await userEvent.keyboard('{Escape}');
    await waitForChanges();

    expect(getDropdown(select)).not.toHaveAttribute('open');
    expect(select.shadowRoot.activeElement).toBe(getInput(select));
  });

  describe.each([false, true])('keyboard dismissal with multiple=%s', (multiple) => {
    it('should restore input focus on Escape before and after selecting a dynamic option', async () => {
      const { root, spyOnEvent, waitForChanges } = await render(
        <div>
          <button type="button">Before select</button>
          <bq-select
            keepOpenOnSelect
            multiple={multiple}
            name="keyboard-dismissal"
            onBqInput={(event) => event.preventDefault()}
          />
        </div>,
      );
      const select = root.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const bqFocus = spyOnEvent('bqFocus');
      const bqBlur = spyOnEvent('bqBlur');
      const parentEscape = vi.fn();
      root.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') parentEscape();
      });

      await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
      await userEvent.tab();
      await userEvent.keyboard('Spanish');
      await waitForChanges();
      await waitForStable(root);

      expect(select.open).toBe(false);
      expect(input.value).toBe('Spanish');

      const spanish = createOption('Spanish');
      select.replaceChildren(spanish);
      await waitForChanges();
      await waitForStable(root);
      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();
      await waitForStable(root);

      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.ariaActiveDescendantElement).toBe(spanish);
      expect(select.open).toBe(true);

      await userEvent.keyboard('{Escape}');
      await waitForChanges();
      await waitForStable(root);

      expect(select.open).toBe(false);
      expect(getDropdown(select).open).toBe(false);
      expect(input).toEqualAttribute('aria-expanded', 'false');
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(getInput(select)).toBe(input);
      expect(input.value).toBe('Spanish');
      expect(bqFocus).toHaveReceivedEventTimes(1);
      expect(bqBlur).toHaveReceivedEventTimes(0);
      expect(parentEscape).not.toHaveBeenCalled();

      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.ariaActiveDescendantElement).toBe(spanish);

      await userEvent.keyboard('{Enter}');
      await waitForChanges();
      await waitForStable(root);

      expect(select.open).toBe(true);
      expect(select.value).toEqual(multiple ? ['Spanish'] : 'Spanish');
      expect(select.shadowRoot.activeElement).toBe(input);

      await userEvent.keyboard('{Escape}');
      await waitForChanges();
      await waitForStable(root);

      expect(select.open).toBe(false);
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.value).toBe(multiple ? '' : 'Spanish');
      expect(select.value).toEqual(multiple ? ['Spanish'] : 'Spanish');
      expect(bqFocus).toHaveReceivedEventTimes(1);
      expect(bqBlur).toHaveReceivedEventTimes(0);
      expect(parentEscape).not.toHaveBeenCalled();

      await userEvent.keyboard('{Escape}');

      expect(parentEscape).toHaveBeenCalledTimes(1);
      expect(select.shadowRoot.activeElement).toBe(input);
    });
  });

  it.each(['parent', 'child'])(
    'should restore input focus on Escape after selecting a nested %s in a drawer',
    async (focusTarget) => {
      const { root, spyOnEvent, waitForChanges } = await render(
        <bq-drawer closeOnEsc>
          <button type="button">Before select</button>
          <bq-select
            keepOpenOnSelect
            multiple
            name="programming-languages"
            onBqInput={(event) => event.preventDefault()}
          />
        </bq-drawer>,
      );
      const drawer = root as HTMLBqDrawerElement;
      const select = root.querySelector<HTMLBqSelectElement>('bq-select');
      const input = getInput(select);
      const bqFocus = spyOnEvent('bqFocus');
      const bqBlur = spyOnEvent('bqBlur');
      const bqClose = spyOnEvent('bqClose');
      await drawer.show();
      await waitForChanges();
      await waitForStable(select);

      await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
      await userEvent.tab();
      await userEvent.keyboard('JavaScript');
      await waitForChanges();
      await waitForStable(select);

      expect(select.shadowRoot.activeElement).toBe(input);
      expect(select.open).toBe(false);
      expect(input.value).toBe('JavaScript');

      const parent = createOption('JavaScript');
      const child = createOption('Advanced');
      parent.expanded = true;
      child.slot = 'options';
      parent.append(child);
      select.replaceChildren(parent);
      await waitForChanges();
      await waitForStable(select);
      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();
      await waitForStable(select);

      expect(select.shadowRoot.activeElement).toBe(input);
      expect(input.ariaActiveDescendantElement).toBe(parent);

      if (focusTarget === 'child') {
        await userEvent.keyboard('{ArrowDown}');
        await waitForChanges();
      }

      const focusedOption = focusTarget === 'child' ? child : parent;
      expect(input.ariaActiveDescendantElement).toBe(focusedOption);

      await userEvent.keyboard('{Enter}');
      await waitForChanges();
      await waitForStable(select);

      expect(select.open).toBe(true);
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(select.value).toEqual(['JavaScript', 'Advanced']);

      await userEvent.keyboard('{Escape}');
      await waitForChanges();
      await waitForStable(select);

      expect(select.open).toBe(false);
      expect(getDropdown(select).open).toBe(false);
      expect(input).toEqualAttribute('aria-expanded', 'false');
      expect(select.shadowRoot.activeElement).toBe(input);
      expect(getInput(select)).toBe(input);
      expect(input.value).toBe('');
      expect(select.value).toEqual(['JavaScript', 'Advanced']);
      expect(drawer.open).toBe(true);
      expect(bqFocus).toHaveReceivedEventTimes(1);
      expect(bqBlur).toHaveReceivedEventTimes(0);
      expect(bqClose).toHaveReceivedEventTimes(0);

      await userEvent.keyboard('{ArrowDown}');
      await waitForChanges();

      expect(select.open).toBe(true);
      expect(input.ariaActiveDescendantElement).toBe(parent);
      expect(bqBlur).toHaveReceivedEventTimes(0);
    },
  );

  it('should discard pending option focus when Escape cancels opening before render', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <div>
        <button type="button">Before select</button>
        <bq-select name="pending-keyboard-dismissal">
          <bq-option value="Spanish">Spanish</bq-option>
        </bq-select>
      </div>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');
    const input = getInput(select);
    const bqBlur = spyOnEvent('bqBlur');

    await userEvent.click(root.querySelector<HTMLButtonElement>('button'));
    await userEvent.tab();
    await waitForChanges();

    // Dispatch together so Escape precedes the opening render.
    for (const key of ['ArrowDown', 'Escape']) {
      input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
    }
    await waitForChanges();

    expect(select.open).toBe(false);
    expect(select.shadowRoot.activeElement).toBe(input);

    await userEvent.keyboard('S');
    await waitForChanges();
    await waitForStable(root);

    expect(select.open).toBe(true);
    expect(input.value).toBe('S');
    expect(select.shadowRoot.activeElement).toBe(input);
    expect(bqBlur).toHaveReceivedEventTimes(0);
  });

  it('should not restore input focus when Tab or an outside click dismisses the panel', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <div>
        <button type="button">Outside select</button>
        <bq-select name="keyboard-dismissal">
          <bq-option value="Spanish">Spanish</bq-option>
        </bq-select>
      </div>,
    );
    const select = root.querySelector<HTMLBqSelectElement>('bq-select');
    const input = getInput(select);
    const outside = root.querySelector<HTMLButtonElement>('button');
    const bqBlur = spyOnEvent('bqBlur');

    await userEvent.click(input);
    await waitForChanges();
    expect(select.open).toBe(true);

    await userEvent.tab({ shift: true });
    await waitForChanges();
    await waitForStable(root);

    expect(select.open).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(bqBlur).toHaveReceivedEventTimes(1);

    await userEvent.click(input);
    await waitForChanges();
    expect(select.open).toBe(true);

    await userEvent.click(outside);
    await waitForChanges();
    await waitForStable(root);

    expect(select.open).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(bqBlur).toHaveReceivedEventTimes(2);
  });

  it('should render a custom suffix icon via the suffix slot', async () => {
    const { root } = await render(
      <bq-select name="bq-select">
        <bq-icon name="arrow-down" slot="suffix" />
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await waitForStable(root);

    const suffixSlot = select.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="suffix"]');
    const assigned = suffixSlot.assignedElements({ flatten: true });

    expect(assigned).toHaveLength(1);
    expect(assigned[0].tagName.toLowerCase()).toBe('bq-icon');
    expect(assigned[0]).toEqualAttribute('name', 'arrow-down');
  });

  it('should debounce the bqInput event when debounceTime is set', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <bq-select name="bq-select" debounceTime={250}>
        <bq-option value="alpha">Alpha</bq-option>
        <bq-option value="beta">Beta</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const bqInput = spyOnEvent('bqInput');
    const input = getInput(select);

    await userEvent.click(input);
    await userEvent.type(input, 'alp');
    await waitForChanges();

    // bqInput should not fire immediately when debounceTime > 0
    expect(bqInput).toHaveReceivedEventTimes(0);

    await sleep(300);

    expect(bqInput).toHaveReceivedEventTimes(1);
  });

  it('should cancel pending input work when disconnected', async () => {
    const { root, spyOnEvent } = await render(
      <bq-select debounceTime={250} name="bq-select">
        <bq-option value="alpha">Alpha</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;
    const bqInput = spyOnEvent('bqInput');
    const input = getInput(select);

    await userEvent.click(input);
    await userEvent.type(input, 'a');
    select.remove();
    await sleep(300);

    expect(bqInput).toHaveReceivedEventTimes(0);
  });

  it('should reset to a given value using the reset method', async () => {
    const { root, waitForChanges } = await render(
      <bq-select name="bq-select">
        <bq-option value="1">Option 1</bq-option>
        <bq-option value="2">Option 2</bq-option>
      </bq-select>,
    );
    const select = root as HTMLBqSelectElement;

    await select.reset('2');
    await waitForChanges();

    expect(select.value).toBe('2');
    expect(root.querySelector('bq-option[value="2"]')).toHaveAttribute('selected');
    expect(getInput(select).value).toBe('Option 2');
  });

  it('should allow overriding the base color variables', async () => {
    const { root } = await render(
      <bq-select
        name="bq-select"
        style={{
          '--bq-select--background-color': 'rgb(1, 2, 3)',
          '--bq-select--border-color': 'rgb(4, 5, 6)',
          '--bq-select--helper-text-color': 'rgb(7, 8, 9)',
          '--bq-select--label-text-color': 'rgb(10, 11, 12)',
          '--bq-select--text-color': 'rgb(13, 14, 15)',
        }}
      >
        <span slot="label">Label</span>
        <span slot="helper-text">Helper text</span>
      </bq-select>,
    );

    await waitForStable(root);
    await waitForTransitions(root);

    expect(computedStyle('bq-select >>> [part="control"]', ['backgroundColor', 'borderTopColor', 'color'])).toEqual({
      backgroundColor: 'rgb(1, 2, 3)',
      borderTopColor: 'rgb(4, 5, 6)',
      color: 'rgb(13, 14, 15)',
    });
    expect(computedStyle('bq-select >>> [part="helper-text"]', ['color']).color).toBe('rgb(7, 8, 9)');
    expect(computedStyle('bq-select >>> [part="label"]', ['color']).color).toBe('rgb(10, 11, 12)');
  });

  it('should map the color variables to the theme role tokens', async () => {
    const { root } = await render(<bq-select name="bq-select" />);

    const hostStyle = getComputedStyle(root);
    const expectedRoles = {
      '--bq-select--background-color': '--bq-ui--primary',
      '--bq-select--border-color': '--bq-stroke--tertiary',
      '--bq-select--border-color-focus': '--bq-stroke--brand',
      '--bq-select--helper-text-color': '--bq-text--primary',
      '--bq-select--label-text-color': '--bq-text--primary',
      '--bq-select--text-color': '--bq-text--primary',
      '--bq-select--text-placeholder-color': '--bq-text--secondary',
    };

    for (const [componentVar, roleVar] of Object.entries(expectedRoles)) {
      expect(hostStyle.getPropertyValue(componentVar).trim()).toBe(hostStyle.getPropertyValue(roleVar).trim());
    }

    for (const status of ['danger', 'success', 'warning']) {
      expect(hostStyle.getPropertyValue(`--bq-select--border-color-${status}`).trim()).toBe(
        hostStyle.getPropertyValue(`--bq-stroke--${status}`).trim(),
      );
      expect(hostStyle.getPropertyValue(`--bq-select--helper-text-color-${status}`).trim()).toBe(
        hostStyle.getPropertyValue(`--bq-text--${status}`).trim(),
      );
    }
  });

  it('should paint the border and helper text with the validation color variables', async () => {
    const { root, setProps } = await render(
      <bq-select name="bq-select">
        <span slot="helper-text">Helper text</span>
      </bq-select>,
    );
    const statuses = { error: 'danger', success: 'success', warning: 'warning' } as const;

    for (const [validationStatus, role] of Object.entries(statuses)) {
      await setProps({ validationStatus });
      await waitForStable(root);
      await waitForTransitions(root);

      expect(computedStyle('bq-select >>> [part="control"]', ['borderTopColor']).borderTopColor).toBe(
        resolveColorToken(`--bq-stroke--${role}`),
      );
      expect(computedStyle('bq-select >>> [part="helper-text"]', ['color']).color).toBe(
        resolveColorToken(`--bq-text--${role}`),
      );
    }
  });

  it('should allow overriding the validation color variables', async () => {
    const { root } = await render(
      <bq-select
        name="bq-select"
        validationStatus="error"
        style={{
          '--bq-select--border-color-danger': 'rgb(1, 2, 3)',
          '--bq-select--helper-text-color-danger': 'rgb(4, 5, 6)',
        }}
      >
        <span slot="helper-text">Helper text</span>
      </bq-select>,
    );

    await waitForStable(root);
    await waitForTransitions(root);

    expect(computedStyle('bq-select >>> [part="control"]', ['borderTopColor']).borderTopColor).toBe('rgb(1, 2, 3)');
    expect(computedStyle('bq-select >>> [part="helper-text"]', ['color']).color).toBe('rgb(4, 5, 6)');
  });

  describe('accessible name', () => {
    it('should name the combobox with the slotted label, not the form name', async () => {
      const { root } = await render(
        <bq-select name="supportPlan">
          {/* biome-ignore lint/a11y/noLabelWithoutControl: reproduces the slotted label markup used in the docs */}
          <label slot="label">Support plan</label>
          <bq-option value="standard">Standard</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;

      await waitForStable(root);

      const label = select.shadowRoot?.querySelector('.bq-select__label');

      expect(label).not.toHaveAttribute('aria-label');
      expect(getInput(select).name).toBe('supportPlan');
      expect(await getAccessibleName(select)).toBe('Support plan');
    });

    it('should name the combobox with the slotted label when there is no name', async () => {
      const { root } = await render(
        <bq-select name={undefined}>
          <span slot="label">Country</span>
          <bq-option value="es">Spain</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;

      await waitForStable(root);

      expect(select.shadowRoot?.querySelector('.bq-select__label')).not.toHaveAttribute('aria-label');
      expect(select).not.toHaveAttribute('name');
      expect(await getAccessibleName(select)).toBe('Country');
    });

    it('should name the combobox with a visually hidden label', async () => {
      const { root } = await render(
        <bq-select name="hiddenLabel">
          <span
            slot="label"
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
            }}
          >
            Hidden label
          </span>
          <bq-option value="a">A</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;

      await waitForStable(root);

      expect(await getAccessibleName(select)).toBe('Hidden label');
    });

    it('should update the accessible name when the label content changes', async () => {
      const { root } = await render(
        <bq-select name="dynamic">
          <span slot="label">Before</span>
          <bq-option value="a">A</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;

      await waitForStable(root);
      expect(await getAccessibleName(select)).toBe('Before');

      select.querySelector('[slot="label"]').textContent = 'After';
      await waitForStable(root);

      expect(await getAccessibleName(select)).toBe('After');
    });

    it('should name each combobox with its own label across multiple instances', async () => {
      const { root } = await render(
        <div>
          <bq-select name="shared">
            <span slot="label">First</span>
            <bq-option value="a">A</bq-option>
          </bq-select>
          <bq-select name="shared">
            <span slot="label">Second</span>
            <bq-option value="b">B</bq-option>
          </bq-select>
          <bq-select name={undefined}>
            <span slot="label">Third</span>
            <bq-option value="c">C</bq-option>
          </bq-select>
          <bq-select name={undefined}>
            <span slot="label">Fourth</span>
            <bq-option value="d">D</bq-option>
          </bq-select>
        </div>,
      );
      const selects = Array.from(root.querySelectorAll('bq-select'));

      await waitForStable(selects[selects.length - 1]);

      const names = await Promise.all(selects.map((select) => getAccessibleName(select)));

      expect(selects[2]).not.toHaveAttribute('name');
      expect(selects[3]).not.toHaveAttribute('name');
      expect(names).toEqual(['First', 'Second', 'Third', 'Fourth']);
    });

    it('should not derive an accessible name from the form name when there is no label', async () => {
      const { root } = await render(
        <bq-select name="supportPlan">
          <bq-option value="standard">Standard</bq-option>
        </bq-select>,
      );
      const select = root as HTMLBqSelectElement;

      await waitForStable(root);

      expect(select.shadowRoot?.querySelector('.bq-select__label')).not.toHaveAttribute('aria-label');
      expect(await getAccessibleName(select)).not.toContain('supportPlan');
    });

    it('should keep the form name as the submission key', async () => {
      const { root } = await render(
        <form>
          <bq-select name="supportPlan" value="standard">
            <span slot="label">Support plan</span>
            <bq-option value="standard">Standard</bq-option>
          </bq-select>
        </form>,
      );
      const select = root.querySelector('bq-select');

      await waitForStable(select);

      expect(getInput(select).name).toBe('supportPlan');
      expect(select.value).toBe('standard');
    });
  });
});
