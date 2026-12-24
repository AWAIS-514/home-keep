import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createDevice, type Device, openApp as openAppOn, toBytes } from './openApp';

let device: Device;
let saved: Device['saved'];
let files: Device['files'];
const openApp = () => openAppOn(device);

const kettle = { name: 'Kettle', brand: 'Philips', quantity: 1, unitPrice: 40 };
const purchase = {
  seller: 'Corner Shop',
  purchaseDate: '2026-12-01',
  currency: 'usd',
  items: [kettle],
};
const pdf = { name: 'receipt.pdf', content: toBytes('%PDF-1.7 test') };
const png = { name: 'photo.png', content: toBytes('\x89PNG\r\n\x1a\n...') };

const errorCode = {
  category: 'Dishwasher',
  brand: 'Whirlpool',
  code: 'f5',
  title: 'Title',
  explanation: 'Meaning',
  severity: 'low' as const,
  applicability: 'brand_agnostic' as const,
  possibleCauses: ['Cause'],
  safeChecks: [{ id: 's', sequence: 1, instruction: 'Check the tap' }],
  escalationGuidance: 'Call a technician',
  sourceReference: 'Manual p. 4',
  lastReviewedDate: '2026-12-01',
};

beforeEach(() => {
  device = createDevice();
  ({ saved, files } = device);
});

describe('saved sessions', () => {
  it('keeps the session and records after a refresh', async () => {
    const first = await openApp();
    await first.services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    await first.services.purchases.create(purchase);

    const second = await openApp();
    expect(second.auth().user?.email).toBe('amina@example.com');
    expect(second.data().purchases).toMatchObject([{ productName: 'Kettle', currency: 'USD' }]);
  });

  it('starts new accounts empty and keeps accounts apart', async () => {
    const { services, data } = await openApp();
    await services.auth.signInDemo();
    expect(data().appliances).toHaveLength(3);
    await services.auth.signOut();
    expect(data().appliances).toHaveLength(0);

    await services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    expect(data().appliances).toHaveLength(0);
    expect(data().members).toMatchObject([{ email: 'amina@example.com', role: 'owner' }]);
    await services.purchases.create(purchase);

    await services.auth.signInDemo();
    expect(data().purchases.some((p) => p.productName === 'Kettle')).toBe(false);
    expect(data().appliances).toHaveLength(3);
  });

  it('never saves a password as plain text', async () => {
    const { services } = await openApp();
    await services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    expect([...saved.values()].join()).not.toContain('long-pass-1');
  });

  it('sets unreadable data aside and still opens', async () => {
    saved.set('homekeep.v1.session', JSON.stringify({ email: 'umair@home.io' }));
    saved.set('homekeep.v1.workspace.usr-1', '{"appliances":"broken"}');
    const { data, auth } = await openApp();
    expect(auth().isAuthenticated).toBe(true);
    expect(data().appliances).toHaveLength(3);
    expect(saved.get('homekeep.v1.workspace.usr-1.unreadable')).toContain('broken');
  });

  it('reports when the browser refuses to save', async () => {
    const { services, app } = await openApp();
    await services.auth.signInDemo();
    vi.spyOn(saved, 'set').mockImplementation(() => {
      throw new Error('quota');
    });
    await services.purchases.create(purchase);
    expect(app().storageError).toMatch(/could not be saved/);
  });
});

describe('password reset', () => {
  it('needs a requested code and then replaces the password', async () => {
    const { services } = await openApp();
    await services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    await services.auth.signOut();
    const reset = () => services.auth.resetPassword('amina@example.com', '123456', 'other-pass-22');

    expect((await reset()).ok).toBe(false);
    await services.auth.requestPasswordReset('amina@example.com');
    expect((await reset()).ok).toBe(true);
    expect((await services.auth.signIn('amina@example.com', 'long-pass-1')).ok).toBe(false);
    expect((await services.auth.signIn('Amina@Example.com', 'other-pass-22')).ok).toBe(true);
  });

  it('does not reveal whether an account exists', async () => {
    const { services } = await openApp();
    const known = await services.auth.requestPasswordReset('umair@home.io');
    expect(await services.auth.requestPasswordReset('nobody@example.com')).toEqual(known);
  });
});

describe('rules', () => {
  it('blocks changes when signed out', async () => {
    const { services, data } = await openApp();
    await expect(services.purchases.create(purchase)).rejects.toThrow('Sign in');
    await expect(services.appliances.setStatus('app-1', 'sold')).rejects.toThrow('Sign in');
    expect(data().purchases).toHaveLength(0);
  });

  it.each([
    [{ items: [{ ...kettle, unitPrice: Number.NaN }] }, 'valid amount'],
    [{ items: [{ ...kettle, unitPrice: -1 }] }, 'negative'],
    [{ items: [] }, 'at least one item'],
    [{ discount: 41 }, 'larger than'],
    [{ returnDeadline: '2026-11-30' }, 'before the purchase'],
    [{ paymentNote: 'Visa 4111 1111 1111 1111' }, 'full card number'],
    [{ items: [{ ...kettle, quantity: 2, applianceId: 'app-1' }] }, 'quantity 1'],
    [{ items: [{ ...kettle, applianceId: 'nope' }] }, 'not found'],
    [{ purchaseDate: '2026-02-30' }, 'valid date'],
    [{ currency: 'dollars' }, 'currency'],
    [{ seller: ' ' }, 'Seller is required'],
  ])('rejects a purchase with %o', async (change, message) => {
    const { services } = await openApp();
    await services.auth.signInDemo();
    await expect(services.purchases.create({ ...purchase, ...change })).rejects.toThrow(message);
  });

  it('lets an edit clear an optional field', async () => {
    const { services, data } = await openApp();
    await services.auth.signInDemo();
    await services.appliances.update('app-1', { serialNumber: undefined });
    const washer = data().appliances.find((a) => a.id === 'app-1');
    expect(washer?.serialNumber).toBeUndefined();
    expect(washer?.name).toBe('Samsung EcoBubble Washer');
  });

  it('allows only editors and admins to publish, with complete content', async () => {
    const { services, data } = await openApp();
    await services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    await expect(services.decoder.publish(errorCode)).rejects.toThrow('Only editors');

    await services.auth.signInDemo();
    for (const gap of [
      { safeChecks: [] },
      { sourceReference: '' },
      { escalationGuidance: '' },
      { lastReviewedDate: '' },
      { lastReviewedDate: '2999-01-01' },
    ]) {
      await expect(services.decoder.publish({ ...errorCode, ...gap })).rejects.toThrow();
    }
    await services.decoder.publish(errorCode);
    expect(data().errorCodes[0]).toMatchObject({ code: 'F5', sourceReference: 'Manual p. 4' });

    const refreshed = await openApp();
    expect(refreshed.data().errorCodes).toHaveLength(3);
  });
});

describe('account settings', () => {
  const signUp = async () => {
    const app = await openApp();
    await app.services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    return app;
  };

  it('verifies, onboards and remembers it', async () => {
    const { services } = await signUp();
    await expect(services.auth.verifyEmail('000000')).rejects.toThrow('not right');
    await services.auth.verifyEmail('123456');
    await expect(services.auth.completeOnboarding({ country: 'PK' }, ' ')).rejects.toThrow(
      'Household name',
    );
    await services.auth.completeOnboarding(
      { country: 'PK', timeZone: 'Asia/Karachi', preferredCurrency: 'PKR' },
      'Tariq Home',
    );
    const { auth, data } = await openApp();
    expect(auth().user).toMatchObject({ emailVerified: true, onboarded: true, country: 'PK' });
    expect(data().householdName).toBe('Tariq Home');
  });

  it('cannot raise its own role or skip verification through a profile update', async () => {
    const { services, auth } = await signUp();
    await services.auth.updateProfile({ platformRole: 'admin', emailVerified: true } as object);
    expect(auth().user).toMatchObject({ platformRole: 'user', emailVerified: false });
  });

  it('changes the password only with the current one', async () => {
    const { services } = await signUp();
    await expect(services.auth.changePassword('wrong-pass', 'new-pass-123')).rejects.toThrow();
    await expect(services.auth.changePassword('long-pass-1', 'short')).rejects.toThrow('8');
    await services.auth.changePassword('long-pass-1', 'new-pass-1234');
    expect((await services.auth.signIn('amina@example.com', 'new-pass-1234')).ok).toBe(true);
  });

  it('exports records without credentials', async () => {
    const { services } = await signUp();
    await services.purchases.create(purchase);
    const data = await services.auth.exportData();
    expect(data.records.purchases).toHaveLength(1);
    expect(JSON.stringify(data)).not.toMatch(/hashed|salt/);
  });

  it('deletes every trace of the account and leaves others alone', async () => {
    const { services, auth } = await signUp();
    await services.purchases.create(purchase);
    await services.auth.signInDemo();
    await services.auth.signIn('amina@example.com', 'long-pass-1');
    await services.auth.deleteAccount();
    expect(auth().user).toBeNull();
    expect([...saved.entries()].flat().join()).not.toMatch(/amina|Kettle/i);
    expect((await services.auth.signIn('amina@example.com', 'long-pass-1')).ok).toBe(false);
    expect((await services.auth.signInDemo()).ok).toBe(true);
  });
});

describe('purchases and appliances together', () => {
  const openDemo = async () => {
    const app = await openApp();
    await app.services.auth.signInDemo();
    const appliance = (id: string) => app.data().appliances.find((a) => a.id === id)!;
    return { ...app, appliance };
  };
  const oven = {
    name: 'Oven',
    brand: 'Bosch',
    model: 'HBA5',
    quantity: 1,
    unitPrice: 500,
    newAppliance: { category: 'Oven', roomLocation: 'Kitchen' },
  };

  it('adds up lines and creates a linked profile with its return deadline', async () => {
    const { services, appliance } = await openDemo();
    const saved = await services.purchases.create({
      ...purchase,
      items: [oven, { ...kettle, quantity: 3, unitPrice: 0.1 }],
      extraCharges: 20,
      discount: 10,
      returnDeadline: '2026-12-31',
    });
    expect(saved).toMatchObject({ price: 510.3, productName: 'Oven + 1 more', currency: 'USD' });
    expect(appliance(saved.linkedApplianceIds[0]!)).toMatchObject({
      model: 'HBA5',
      purchaseDate: '2026-12-01',
      returnWindow: { purchaseId: saved.id, deadlineDate: '2026-12-31' },
    });
  });

  it('creates no profile when the purchase is refused', async () => {
    const { services, data } = await openDemo();
    const refused = services.purchases.create({ ...purchase, items: [oven], currency: 'x' });
    await expect(refused).rejects.toThrow();
    expect(data().appliances).toHaveLength(3);
  });

  it('keeps one return deadline whichever page changes it', async () => {
    const { services, data, appliance } = await openDemo();
    const saved = () => data().purchases.find((p) => p.id === 'pur-3')!;
    await services.appliances.saveReturnWindow('app-3', { deadlineDate: '2026-12-30' });
    expect(saved().returnDeadline).toBe('2026-12-30');

    const input = { ...purchase, purchaseDate: '2026-12-10' };
    const items = [{ ...kettle, applianceId: 'app-3' }];
    await services.purchases.update('pur-3', { ...input, items, returnDeadline: '2027-01-05' });
    expect(appliance('app-3').returnWindow?.deadlineDate).toBe('2027-01-05');
    await services.purchases.update('pur-3', input);
    expect(appliance('app-3').returnWindow).toBeUndefined();
    expect(appliance('app-1').returnWindow).toBeDefined();
  });
});

describe('files', () => {
  it('stores, opens and deletes a private file for its owner only', async () => {
    const { services, data } = await openApp();
    await services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    const doc = await services.documents.upload({ title: 'Receipt', type: 'receipt' }, pdf);
    expect(doc).toMatchObject({ mimeType: 'application/pdf', fileName: 'receipt.pdf' });
    expect((await services.documents.open(doc.id)).content.byteLength).toBe(13);

    await services.auth.signInDemo();
    await expect(services.documents.open(doc.id)).rejects.toThrow('not found');
    await services.auth.signIn('amina@example.com', 'long-pass-1');
    await services.documents.remove(doc.id);
    expect([files.size, data().documents.length]).toEqual([0, 0]);
  });

  it.each([
    [{ name: 'page.html', content: pdf.content }, 'Unsupported'],
    [{ name: 'fake.pdf', content: toBytes('<script>alert(1)</script>') }, 'does not match'],
    [{ name: 'photo.pdf', content: png.content }, 'does not match'],
    [{ name: 'empty.pdf', content: toBytes('') }, 'empty'],
    [{ name: 'big.pdf', content: new ArrayBuffer(10 * 1024 * 1024 + 1) }, '10 MB'],
  ])('refuses an unsafe upload (%#)', async (file, message) => {
    const { services } = await openApp();
    await services.auth.signInDemo();
    const upload = services.documents.upload({ title: 'x', type: 'receipt' }, file);
    await expect(upload).rejects.toThrow(message);
    expect(files.size).toBe(0);
  });

  it('replaces a photo without leaving the old one, and refuses a PDF photo', async () => {
    const { services } = await openApp();
    await services.auth.signInDemo();
    await services.appliances.setImage('app-1', png);
    await services.appliances.setImage('app-1', png);
    expect(files.size).toBe(1);
    await expect(services.appliances.setImage('app-1', pdf)).rejects.toThrow('JPG or PNG');
    await services.appliances.setImage('app-1', null);
    expect(files.size).toBe(0);
  });

  it('refuses script links as manuals', async () => {
    const { services } = await openApp();
    await services.auth.signInDemo();
    const link = { title: 'Manual', url: 'javascript:alert(1)' };
    await expect(services.documents.addManualLink(link)).rejects.toThrow('web address');
  });

  it('deletes files with the account', async () => {
    const { services } = await openApp();
    await services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    await services.documents.upload({ title: 'Receipt', type: 'receipt' }, pdf);
    await services.auth.deleteAccount();
    expect(files.size).toBe(0);
  });
});

describe('reminders', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-24T09:00:00Z') });
  });
  afterEach(() => vi.useRealTimers());

  const openWithPurchase = async (returnDeadline: string) => {
    const app = await openApp();
    await app.services.auth.signUp('Amina', 'amina@example.com', 'long-pass-1');
    const saved = await app.services.purchases.create({ ...purchase, returnDeadline });
    const titles = () => app.data().notifications.map((n) => `${n.title} | ${n.body}`);
    const passTo = async (date: string) => {
      vi.setSystemTime(new Date(`${date}T09:00:00Z`));
      await app.services.reminders.refresh();
    };
    return { ...app, saved, titles, passTo };
  };

  it('delivers once, on the right day, and remembers it after a refresh', async () => {
    const { services, titles, passTo } = await openWithPurchase('2027-01-10');
    await passTo('2027-01-02');
    expect(titles()).toEqual([]);
    await passTo('2027-01-03');
    await services.reminders.refresh();
    expect(titles()).toEqual(['Kettle | Last day to return: Jan 10, 2027']);
    expect((await openApp()).data().notifications).toHaveLength(1);
  });

  it('follows a changed date and disappears with its deadline', async () => {
    const { services, data, saved, titles } = await openWithPurchase('2026-12-28');
    expect(titles()).toHaveLength(1);
    const items = [kettle];
    await services.purchases.update(saved.id, { ...purchase, items, returnDeadline: '2027-02-01' });
    expect(data().reminders).toMatchObject([{ targetDate: '2027-02-01', sent: false }]);
    await services.purchases.update(saved.id, { ...purchase, items });
    expect(data().reminders).toEqual([]);
  });

  it('respects switched-off topics and removed reminders', async () => {
    const { services, data, titles, passTo } = await openWithPurchase('2027-01-10');
    await services.auth.updateProfile({ notifReturn: false });
    await passTo('2027-01-05');
    expect(titles()).toEqual([]);
    await services.reminders.remove(data().reminders[0]!.id);
    await services.auth.updateProfile({ notifReturn: true });
    expect(titles()).toEqual([]);
  });

  it('stops reminding about things that were sold', async () => {
    const { services, data } = await openApp();
    await services.auth.signInDemo();
    const about = () => data().reminders.filter((r) => r.applianceId === 'app-1').length;
    expect(about()).toBeGreaterThan(0);
    await services.appliances.setStatus('app-1', 'sold');
    expect(about()).toBe(0);
  });

  it('gives one notification when two reminders for a deadline are due together', async () => {
    const { services, data } = await openApp();
    await services.auth.signInDemo();
    const ofBosch = data().reminders.filter((r) => r.sent && r.recordType === 'return_window');
    expect(ofBosch).toHaveLength(2);
    expect(data().notifications.filter((n) => n.body.startsWith('Last day'))).toHaveLength(1);
  });

  it('sends a marked test without using up a real reminder', async () => {
    const { services, data } = await openWithPurchase('2027-01-10');
    await services.reminders.sendTest();
    expect(data().notifications[0]?.title).toBe('Test reminder');
    expect(data().reminders[0]?.sent).toBe(false);
  });

  it('adds an earlier reminder but refuses the same one twice', async () => {
    const { services, data } = await openApp();
    await services.auth.signInDemo();
    const input = {
      applianceId: 'app-1',
      recordType: 'warranty' as const,
      channel: 'in_app' as const,
      leadDays: 30,
    };
    await services.reminders.create(input);
    expect(data().reminders[0]).toMatchObject({ leadDays: 30, targetDate: '2027-04-12' });
    await expect(services.reminders.create(input)).rejects.toThrow('already');
  });
});

describe('public decoder', () => {
  it('takes feedback and code requests from visitors and keeps them apart from households', async () => {
    const { services, data } = await openApp();
    await services.decoder.submitFeedback({
      errorCodeId: 'err-e24',
      helpful: false,
      reason: 'outdated',
    });
    await services.decoder.requestCode({ brand: 'Bosch', code: 'E15' });
    await services.decoder.requestCode({ brand: 'bosch', code: 'e-15' });
    expect(data().codeRequests).toHaveLength(1);
    const refreshed = await openApp();
    expect(refreshed.data().feedback).toMatchObject([{ reason: 'outdated' }]);
    expect([...saved.keys()]).toEqual(['homekeep.v1.knowledge']);
  });

  it('keeps the sample warning even when an older copy was saved without it', async () => {
    const { services, data } = await openApp();
    await services.decoder.requestCode({ brand: 'Bosch', code: 'E15' });
    const key = 'homekeep.v1.knowledge';
    const old = JSON.parse(saved.get(key)!);
    old.errorCodes.forEach((e: { isSample?: boolean }) => delete e.isSample);
    saved.set(key, JSON.stringify(old));
    expect(data().errorCodes).toHaveLength(2);
    expect((await openApp()).data().errorCodes.every((e) => e.isSample)).toBe(true);
  });
});

describe('repairs and maintenance', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-24T09:00:00Z') });
  });
  afterEach(() => vi.useRealTimers());

  const openDemo = async () => {
    const app = await openApp();
    await app.services.auth.signInDemo();
    return app;
  };
  const repair = {
    applianceId: 'app-1',
    problem: 'Leaks from the door',
    visitDate: '2026-12-20',
    labourCost: 60.1,
    partsCost: 20.2,
    otherCost: 5,
    currency: 'usd',
    status: 'reported' as const,
  };
  const task = {
    applianceId: 'app-1',
    title: 'Clean the seal',
    dueDate: '2026-12-20',
    repeatIntervalDays: 30,
    currency: 'USD',
  };

  it('works out the total and needs a technician and diagnosis only once repaired', async () => {
    const { services, data } = await openDemo();
    const saved = await services.repairs.create(repair);
    expect(saved).toMatchObject({ totalCost: 85.3, currency: 'USD', technicianName: '' });
    const done = { ...repair, status: 'repaired' as const };
    await expect(services.repairs.update(saved.id, done)).rejects.toThrow('who did the repair');
    await expect(
      services.repairs.update(saved.id, { ...done, technicianName: 'Ali' }),
    ).rejects.toThrow('diagnosis');
    expect(data().activities[0]?.targetPath).toBe(`/repairs/${saved.id}`);
  });

  it('solves the linked issue when the repair is finished', async () => {
    const { services, data } = await openDemo();
    const issue = { applianceId: 'app-1', symptoms: 'Leak', reportedDate: '2026-12-19' };
    await services.issues.create({ ...issue, status: 'open' });
    const issueId = data().issues[0]!.id;
    await expect(
      services.repairs.create({ ...repair, applianceId: 'app-2', issueId }),
    ).rejects.toThrow('another appliance');
    await services.repairs.create({
      ...repair,
      issueId,
      status: 'repaired',
      technicianName: 'Ali',
      diagnosis: 'Worn seal',
    });
    expect(data().issues[0]).toMatchObject({
      status: 'resolved',
      resolvedDate: '2026-12-24',
      outcome: 'Worn seal',
    });
  });

  it('keeps an invoice with the appliance when its repair is deleted', async () => {
    const { services, data } = await openDemo();
    const { id } = await services.repairs.create(repair);
    const doc = await services.documents.upload(
      { title: 'Inv', type: 'invoice', repairId: id },
      pdf,
    );
    expect(doc).toMatchObject({ repairId: id, applianceId: 'app-1' });
    await services.repairs.update(id, { ...repair, applianceId: 'app-2' });
    await services.repairs.remove(id);
    const kept = data().documents.find((d) => d.id === doc.id);
    expect(kept).toMatchObject({ applianceId: 'app-2' });
    expect(kept?.repairId).toBeUndefined();
  });

  it('schedules the next round, keeps history and can undo it', async () => {
    const { services, data } = await openDemo();
    await services.maintenance.create(task);
    const { id } = data().maintenance[0]!;
    const before = data().maintenance.length;
    await services.maintenance.complete(id, { date: '2026-12-22', cost: 12, notes: 'Done' });
    const [next] = data().maintenance;
    expect(next).toMatchObject({ dueDate: '2027-01-21', status: 'upcoming' });
    expect(next?.notes).toBeUndefined();
    const finished = () => data().maintenance.find((m) => m.id === id);
    expect(finished()).toMatchObject({ status: 'completed', actualCost: 12, nextTaskId: next?.id });
    expect(data().reminders.some((r) => r.id === `auto-maintenance-${next?.id}`)).toBe(true);
    await expect(services.maintenance.complete(id, { date: '2026-12-22' })).rejects.toThrow(
      'already finished',
    );

    await services.maintenance.reopen(id);
    expect(data().maintenance).toHaveLength(before);
    expect(finished()?.status).toBe('upcoming');
  });

  it('refuses to undo a round when a later one is finished', async () => {
    const { services, data } = await openDemo();
    await services.maintenance.create(task);
    const first = data().maintenance[0]!.id;
    await services.maintenance.skip(first, {});
    const second = data().maintenance[0]!;
    // Skipping keeps the rhythm of the original date.
    expect(second.dueDate).toBe('2027-01-19');
    await services.maintenance.skip(second.id, { nextDueDate: '2027-03-01' });
    expect(data().maintenance[0]?.dueDate).toBe('2027-03-01');
    await expect(services.maintenance.reopen(first)).rejects.toThrow('later round');
  });

  it('moves the reminder when a task is rescheduled, and does not repeat one-time tasks', async () => {
    const { services, data } = await openDemo();
    await services.maintenance.create({ ...task, repeatIntervalDays: undefined });
    const { id } = data().maintenance[0]!;
    await expect(services.maintenance.reschedule(id, '2026-12-01')).rejects.toThrow('later date');
    await services.maintenance.reschedule(id, '2027-02-01');
    expect(data().reminders.find((r) => r.id === `auto-maintenance-${id}`)).toMatchObject({
      targetDate: '2027-02-01',
      sent: false,
    });
    const count = data().maintenance.length;
    await services.maintenance.complete(id, { date: '2026-12-24' });
    expect(data().maintenance).toHaveLength(count);
  });

  it('never suggests a skipped round in the past, and builds a timeline newest first', async () => {
    const { data } = await openDemo();
    const { getApplianceTimeline, getNextDueDate } = await import('../src');
    const old = { dueDate: '2026-01-01', repeatIntervalDays: 7 };
    expect(getNextDueDate(old, { status: 'skipped' })! >= '2026-12-24').toBe(true);
    const fridge = data().appliances.find((a) => a.id === 'app-2')!;
    const events = getApplianceTimeline(fridge, data());
    const dates = events.map((e) => e.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(events.find((e) => e.kind === 'repair')).toMatchObject({
      title: 'Ice maker slow to refill',
      cost: { amount: 145, currency: 'USD' },
      path: '/repairs/rep-1',
    });
    // On one day, the later step comes first.
    const sameDay = events.filter((e) => e.id === 'iss-1' || e.id === 'iss-1-resolved');
    expect(sameDay.map((e) => e.id)).toEqual(['iss-1-resolved', 'iss-1']);
    // Planned work is not history.
    expect(events.some((e) => e.kind === 'maintenance')).toBe(false);
  });
});
