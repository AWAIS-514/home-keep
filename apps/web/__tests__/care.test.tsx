// @vitest-environment jsdom
import { expect, it } from 'vitest';

import { fill, openPage, press, setUpApp, text } from './appHarness';

setUpApp();

it('turns an issue into a finished repair that shows in the history and spending', async () => {
  await openPage('/repairs?view=issues');
  await press('Explore With Demo Data');
  await press('Report Issue');
  await press('Save Issue');
  expect(text()).toContain('Symptoms is required');
  await fill('Symptoms', 'Water under the washer');
  await fill('Appliance', 'app-1');
  await press('Save Issue');
  await press('Start a Repair');
  expect(window.location.pathname).toBe('/repairs/new');

  await fill('Labour', '80');
  await fill('Parts', '19.50');
  expect(text()).toContain('$99.50');
  await fill('Status', 'repaired');
  await press('Save Repair');
  expect(text()).toContain('who did the repair');
  await fill('Technician or company', 'Test Repairs');
  await fill('Diagnosis and work done', 'Worn hose replaced');
  await press('Save Repair');
  expect(window.location.pathname).toMatch(/^\/repairs\/rep-/);
  expect(text()).toContain('Repaired');

  await press('Samsung EcoBubble Washer');
  await press('History');
  expect(text()).toContain('Problem solved: Water under the washer');
  expect(text()).toContain('$99.50');
  await openPage('/repairs?view=issues');
  expect(text()).toContain('Worn hose replaced');
});

it('completes a repeating task, schedules the next one and keeps the history', async () => {
  await openPage('/care');
  await press('Explore With Demo Data');
  await fill('Show tasks for', 'app-1');
  expect(text()).toContain('Schedule (1)');
  await press('Complete');
  await fill('Cost (USD)', '7.25');
  await fill('Notes', 'Coins removed');
  await press('Save as Done');
  expect(text()).toContain('Schedule (1)');
  await press('History (1)');
  expect(text()).toContain('Coins removed');
  expect(text()).toContain('$7.25');
  await press('Reopen');
  expect(text()).toContain('History (0)');
});

it('fills a task from a suggestion for the kind of appliance', async () => {
  await openPage('/care');
  await press('Explore With Demo Data');
  await press('+ Add Task');
  await fill('Appliance', 'app-3');
  await press('Clean the removable filter');
  await press('Add Task');
  expect(text()).toContain('Enter a valid date');
  await fill('Due date', '2099-01-01');
  await press('Add Task');
  expect(text()).toContain('Every 30 days');
  expect(text()).toContain('Schedule (4)');
});
