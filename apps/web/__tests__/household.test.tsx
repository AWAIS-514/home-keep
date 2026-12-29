// @vitest-environment jsdom
import { act } from 'react';
import { expect, it, vi } from 'vitest';

import { fill, openPage, press, setUpApp, text } from './appHarness';

setUpApp();

const buttons = (): string[] =>
  Array.from(document.querySelectorAll('main [role="button"], main button')).map(
    (el) => el.textContent ?? '',
  );

const ROLES = {
  owner: 'Explore With Demo Data',
  admin: 'Demo as administrator',
  member: 'Demo as member',
} as const;

const readBlob = (blob: Blob): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });

const signUp = async (name: string) => {
  const tab = Array.from(document.querySelectorAll<HTMLElement>('main [tabindex="0"]')).find(
    (el) => el.textContent === 'Sign Up',
  );
  await act(async () => tab?.click());
  await fill('Full name', name);
  await fill('Email address', `${name.toLowerCase()}@example.com`);
  await fill('Password', 'long-pass-1');
  await fill('Confirm password', 'long-pass-1');
  await press('Create Account');
  // The password is hashed for real, which takes a moment.
  await vi.waitFor(() => expect(text()).toContain('Verification code'), 10_000);
  await fill('Verification code', '123456');
  await press('Confirm Email');
};

it.each([
  ['owner', true],
  ['admin', true],
  ['member', false],
] as const)('shows the %s only the actions the role allows on records', async (role, canEdit) => {
  await openPage('/appliances/app-1');
  await press(ROLES[role]);
  expect(text()).toContain('Added by');
  for (const label of ['Edit', 'Edit Warranty']) expect(buttons().includes(label)).toBe(canEdit);
  await press('Care');
  expect(buttons()).toContain('+ Add Task');

  await openPage('/care');
  expect(buttons().includes('Complete')).toBe(canEdit);
  await openPage('/appliances/app-1/edit');
  expect(text().includes('You can only view this')).toBe(!canEdit);
});

it.each([
  ['owner', true],
  ['admin', false],
  ['member', false],
] as const)('lets the %s manage members: %s', async (role, isOwner) => {
  await openPage('/household');
  await press(ROLES[role]);
  for (const label of ['Rename', 'Change Role', 'Remove', 'Create Invitation']) {
    expect(buttons().includes(label), label).toBe(isOwner);
  }
  expect(buttons().includes('Leave Household…')).toBe(!isOwner);
});

it('keeps a private appliance away from the owner until it is shared', async () => {
  await openPage('/appliances/new');
  await press(ROLES.member);
  for (const [label, value] of [
    ['Product name', 'Secret Fridge'],
    ['Category', 'Fridge'],
    ['Brand', 'LG'],
    ['Model number', 'X1'],
    ['Room or location', 'Bedroom'],
  ] as const) {
    await fill(label, value);
  }
  const checkbox = Array.from(document.querySelectorAll('label'))
    .find((l) => l.textContent?.includes('Only I can see this'))
    ?.querySelector('input');
  await act(async () => checkbox?.click());
  await press('Save Appliance');
  expect(text()).toContain('Only you can see it');
  const path = window.location.pathname;

  const openAs = async (label: string) => {
    window.localStorage.removeItem('homekeep.v1.session');
    await openPage(path);
    await press(label);
  };
  await openAs(ROLES.owner);
  expect(text()).toContain('Appliance not found');
  await openAs(ROLES.member);
  await press('Share With Household');
  await openAs(ROLES.owner);
  expect(text()).toContain('Secret Fridge');
  expect(text()).toContain('Added by Sarah Khan');
});

it('invites with a link, joins and leaves', async () => {
  await openPage('/household');
  await press(ROLES.owner);
  await press('Link for anyone');
  await press('Create Invitation');
  const link = /\/join\/hh-1\.[\w.-]+?(?=Copy Link)/.exec(text())?.[0];
  expect(link).toBeTruthy();

  window.localStorage.removeItem('homekeep.v1.session');
  await openPage(link!);
  expect(text()).toContain('create an account to see this invitation');
  await signUp('Bilal');
  await fill('Country', 'PK');
  await press('Continue');
  await fill('Household name', 'Bilal Home');
  await press('Continue');
  await press('Finish Setup');
  expect(text()).toContain('Join Umair Residence');
  await press('Join Household');
  expect(window.location.pathname).toBe('/household');
  expect(text()).toContain('Bilal (you)');
  expect(text()).toContain('Your role: Member');

  await press('Leave Household…');
  await press('Leave Now');
  expect(document.querySelector('h1, [aria-level="1"]')?.textContent).toBe('Bilal Home');
  await openPage(link!);
  expect(text()).toContain('You cannot join with this link');
});

it('filters a report and downloads it as CSV and PDF', async () => {
  const files: Blob[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  URL.createObjectURL = (blob) => `blob:${files.push(blob as Blob)}`;
  URL.revokeObjectURL = () => undefined;

  await openPage('/reports');
  await press(ROLES.owner);
  expect(text()).toContain('$4,756');
  await fill('Category', 'Laundry');
  expect(text()).not.toContain('$4,756');
  expect(text()).toContain('Samsung EcoBubble Washer');
  await press('Download CSV');
  await press('Download PDF');
  const [csv, pdf] = await Promise.all(files.map(readBlob));
  expect(csv).toContain('Samsung EcoBubble Washer');
  expect(csv).not.toContain('Bosch');
  expect(pdf).toMatch(/^%PDF-1\.4/);
  expect(pdf).toContain('Category: Laundry');

  await fill('Category', '');
  await press('Own dates');
  await fill('First day', '2026-05-02');
  await fill('Last day', '2026-05-01');
  expect(text()).toContain('The first day is after the last day.');
  vi.restoreAllMocks();
});
