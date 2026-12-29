// @vitest-environment jsdom
import { act } from 'react';
import { expect, it } from 'vitest';

import { fill, openPage, press, setUpApp, text } from './appHarness';

setUpApp();

it('asks a visitor to sign in, then opens the page they wanted', async () => {
  await openPage('/reports');
  expect(text()).toContain('Sign in to open this page.');
  await press('Explore With Demo Data');
  expect(text()).toContain('Ownership cost by product');
  expect(window.location.pathname).toBe('/reports');

  await openPage('/reports');
  expect(text()).toContain('Ownership cost by product');
});

it('hides private pages again after signing out', async () => {
  await openPage('/settings');
  await press('Explore With Demo Data');
  await press('Sign Out');
  expect(text()).toContain('Sign in to open this page.');
});

it('saves a purchase with a new appliance and follows it to its page', async () => {
  await openPage('/purchases/new');
  await press('Explore With Demo Data');
  await fill('Seller', 'Corner Shop');
  await fill('Purchase date', '2026-12-20');
  await fill('Product name', 'Test Oven');
  await fill('Brand', 'Acme');
  await fill('Price for one', 'abc');
  await press('Save Purchase');
  expect(text()).toContain('Enter a valid amount');

  await fill('Price for one', '1,250.50');
  await fill('Appliance profile', 'new');
  await press('Save Purchase');
  expect(text()).toContain('Category is required');
  await fill('Category', 'Oven');
  await fill('Room or location', 'Kitchen');
  await press('Save Purchase');
  expect(text()).toContain('Add the model number');
  await fill('Model number', 'X-9');
  await press('Save Purchase');
  expect(window.location.pathname).toMatch(/^\/purchases\/pur-/);
  expect(text()).toContain('$1,250.5');

  await press('Test Oven');
  expect(window.location.pathname).toMatch(/^\/appliances\/app-/);
  await press('Add Warranty');
  await press('Save Warranty');
  expect(text()).toContain('Acme standard warranty');
  expect(text()).toContain('(estimated)');
});

it('edits an appliance on its own page', async () => {
  await openPage('/appliances/app-1/edit');
  await press('Explore With Demo Data');
  await fill('Product name', 'Renamed Washer');
  await press('Save Appliance');
  expect(window.location.pathname).toBe('/appliances/app-1');
  expect(document.querySelector('[role="heading"], h1')?.textContent).toBe('Renamed Washer');
});

it('does not show another appliance for an unknown link', async () => {
  await openPage('/appliances/does-not-exist');
  await press('Explore With Demo Data');
  expect(text()).toContain('Appliance not found');
  expect(text()).not.toContain('EcoBubble');
});

it('leaves the sign-in page once signed in', async () => {
  await openPage('/auth');
  await press('Explore With Demo Data');
  expect(window.location.pathname).toBe('/');
  expect(text()).toContain('Recorded Home Spend');
});

it('ties form labels to their inputs and announces dialogs', async () => {
  await openPage('/household');
  await press('Explore With Demo Data');
  const label = Array.from(document.querySelectorAll('label')).find((l) =>
    l.textContent?.startsWith('Email address'),
  );
  expect(document.getElementById(label?.htmlFor ?? '')?.getAttribute('type')).toBe('email');

  await press('Remove');
  const dialog = document.querySelector('dialog')!;
  expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent).toBe(
    'Remove Zain Khan?',
  );
  await press('Remove Member');
  expect(document.querySelector('dialog')).toBeNull();
  expect(document.querySelector('table')?.textContent).not.toContain('Zain Khan');
});

const unreadLabel = () =>
  document.querySelector('[aria-label^="Notifications,"]')?.getAttribute('aria-label');

it('shows a test reminder in the app and counts it as unread', async () => {
  await openPage('/notifications');
  await press('Explore With Demo Data');
  await press('Mark All Read');
  expect(unreadLabel()).toBe('Notifications, 0 unread');
  await press('Send Test Reminder');
  expect(text()).toContain('This is a test.');
  expect(unreadLabel()).toBe('Notifications, 1 unread');
});

it('searches all household records from a link', async () => {
  await openPage('/search?q=bosch');
  await press('Explore With Demo Data');
  expect(window.location.search).toBe('?q=bosch');
  for (const found of ['Bosch 800 Series Dishwasher', 'BestBuy_Bosch_800_Receipt', 'Bosch E24']) {
    expect(text()).toContain(found);
  }
  await fill('Search your household', 'no such thing');
  expect(text()).toContain('Nothing found');
});

it('lists warranties and return deadlines separately', async () => {
  await openPage('/warranties');
  await press('Explore With Demo Data');
  expect(text()).toContain('Warranty end');
  await press('Return deadlines');
  expect(text()).toContain('Return deadline •');
  expect(text()).not.toContain('Warranty end');
});

it('finds a code step by step, then saves it after signing in', async () => {
  await openPage('/decoder');
  await fill('1. Appliance type', 'Dishwasher');
  await fill('2. Brand', 'Bosch');
  await fill('3. Model number', 'SHPM88Z75N');
  await fill('4. Error code', 'e-24');
  await press('Find Code');
  expect(window.location.pathname).toBe('/decoder/bosch/e24');
  expect(document.title).toContain('Bosch E24');
  expect(text()).toContain('Listed for your model');

  await press('Sign In to Save This Issue');
  await press('Explore With Demo Data');
  expect(window.location.pathname).toBe('/decoder/bosch/e24');
  await press('Save This Issue');
  await press('Save Issue');
  await openPage('/decoder');
  expect(text()).toContain('Your saved issues');
  expect(text()).toContain('Bosch E24: Drainage Fault');
});

it('does not guess an unknown code, and lets a visitor request it', async () => {
  await openPage('/decoder/bosch/zz9');
  expect(text()).toContain('No published result for Bosch ZZ9');
  await press('Request This Code');
  expect(text()).toContain('Editors can see');
  await openPage('/settings/content');
  await press('Explore With Demo Data');
  expect(text()).toContain('Bosch ZZ9');
});

it('offers password recovery as a link, not as tabs', async () => {
  await openPage('/auth');
  expect(text()).not.toContain('Reset');
  await press('Forgot password?');
  expect(text()).toContain('Forgot your password?');
  await press('I already have a code');
  expect(text()).toContain('Reset your password');
  await press('Back to Sign In');
  expect(text()).toContain('Sign in to HomeKeep');
});

it('switches the theme and opens the menu with labelled icons', async () => {
  await openPage('/');
  await press('Explore With Demo Data');
  const icon = (label: string) =>
    document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  await act(async () => icon('Switch to dark mode').click());
  expect(icon('Switch to light mode').textContent).toBe('');
  await act(async () => icon('Open menu').click());
  expect(document.querySelector('#hk-main-nav')?.getAttribute('data-open')).toBe('true');
  await act(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  });
  expect(icon('Open menu').getAttribute('aria-expanded')).toBe('false');
});

it('marks the current page in the side navigation and closes the menu after a choice', async () => {
  await openPage('/reports');
  await press('Explore With Demo Data');
  const sidebar = () => document.querySelector('#hk-main-nav')!;
  const current = () => sidebar().querySelector('[aria-current="page"]')?.textContent;
  expect(current()).toBe('Reports');
  await act(async () =>
    document.querySelector<HTMLButtonElement>('button[aria-label="Open menu"]')!.click(),
  );
  expect(sidebar().getAttribute('data-open')).toBe('true');
  await press('Household');
  expect(window.location.pathname).toBe('/household');
  expect(sidebar().getAttribute('data-open')).toBe('false');
  expect(current()).toBe('Household');
});

it('decodes a code from the overview', async () => {
  await openPage('/');
  await press('Sign In');
  await press('Explore With Demo Data');
  const field = document.querySelector<HTMLInputElement>('input[aria-label="Error code"]')!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(field, 'e-24');
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await press('Decode');
  expect(window.location.pathname).toBe('/decoder/bosch/e24');
});
