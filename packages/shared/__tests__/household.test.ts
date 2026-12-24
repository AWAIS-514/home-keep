import { beforeEach, describe, expect, it } from 'vitest';

import { createDevice, type Device, openApp, toBytes } from './openApp';

type App = Awaited<ReturnType<typeof openApp>>;

let device: Device;
let app: App;

beforeEach(async () => {
  device = createDevice();
  app = await openApp(device);
});

const oven = {
  name: 'Oven',
  category: 'Oven',
  brand: 'Bosch',
  model: 'HB1',
  roomLocation: 'Kitchen',
  status: 'active' as const,
  currency: 'USD',
};
const lamp = {
  seller: 'Corner Shop',
  purchaseDate: '2026-12-01',
  currency: 'USD',
  items: [{ name: 'Lamp', brand: 'Ikea', quantity: 1, unitPrice: 20 }],
};
const names = (records: { name: string }[]) => records.map((r) => r.name);
const forbidden = { code: 'forbidden' };
const conflict = { code: 'conflict' };

const as = (role: 'owner' | 'admin' | 'member') => app.services.auth.signInDemo(role);
const signUp = (name: string) =>
  app.services.auth.signUp(name, `${name.toLowerCase()}@example.com`, 'long-pass-1');
const signIn = (name: string) =>
  app.services.auth.signIn(`${name.toLowerCase()}@example.com`, 'long-pass-1');

describe('roles', () => {
  it('lets the owner manage everything, an administrator records, a member only their own', async () => {
    const { services, data } = app;
    await as('member');
    expect(data().appliances).toHaveLength(3);
    const shared = data().appliances[0]!.id;
    const [purchase, repair, task, doc, issue] = [
      data().purchases[0]!.id,
      data().repairs[0]!.id,
      data().maintenance[0]!.id,
      data().documents[0]!.id,
      data().issues[0]!.id,
    ];
    for (const attempt of [
      () => services.appliances.update(shared, { name: 'X' }),
      () => services.appliances.setStatus(shared, 'disposed'),
      () => services.appliances.removeWarranty(shared),
      () => services.appliances.removeReturnWindow(shared),
      () => services.appliances.setImage(shared, null),
      () => services.purchases.archive(purchase),
      () => services.purchases.update(purchase, lamp),
      () => services.repairs.remove(repair),
      () => services.maintenance.reopen(task),
      () => services.documents.remove(doc),
      () => services.issues.remove(issue),
      () => services.household.rename('Mine'),
      () => services.household.invite({ role: 'admin' }),
      () => services.household.setRole('usr-3', 'owner'),
      () => services.household.setCanEditShared('usr-3', true),
      () => services.household.remove('usr-2'),
      () => services.household.delete(),
    ]) {
      await expect(attempt(), attempt.toString()).rejects.toMatchObject(forbidden);
    }
    const own = await services.appliances.create(oven);
    await services.appliances.update(own.id, { name: 'My Oven' });

    await as('admin');
    await services.appliances.update(shared, { name: 'Washer' });
    await services.appliances.update(own.id, { name: 'Our Oven' });
    await expect(services.household.remove('usr-3')).rejects.toMatchObject(forbidden);
    await expect(services.household.invite({ role: 'member' })).rejects.toMatchObject(forbidden);

    await as('owner');
    expect(names(data().appliances)).toEqual(expect.arrayContaining(['Washer', 'Our Oven']));
  });

  it('lets the owner allow one member to change shared records', async () => {
    const { services, data } = app;
    await as('owner');
    await services.household.setCanEditShared('usr-3', true);
    await as('member');
    await services.appliances.update(data().appliances[0]!.id, { name: 'Washer' });
    await expect(services.household.rename('Mine')).rejects.toMatchObject(forbidden);
  });

  it('hands the household over, leaving one owner', async () => {
    const { services, data } = app;
    await as('owner');
    await expect(services.household.leave()).rejects.toMatchObject(conflict);
    await expect(services.household.remove('usr-1')).rejects.toMatchObject(conflict);
    await services.household.setRole('usr-2', 'owner');
    expect(data().members.map((m) => m.role)).toEqual(['admin', 'owner', 'member']);
    await expect(services.household.rename('X')).rejects.toMatchObject(forbidden);
    await services.household.leave();
    expect(data().householdId).not.toBe('hh-1');
    await as('owner');
    expect(data().householdId).not.toBe('hh-1');
    await as('admin');
    expect(data().householdId).toBe('hh-1');
    await services.household.rename('Zain Residence');
  });

  it('does not close an issue the person may not change', async () => {
    const { services, data } = app;
    await as('owner');
    const applianceId = data().appliances[0]!.id;
    await services.issues.create({
      applianceId,
      symptoms: 'Leaks',
      reportedDate: '2026-12-01',
      status: 'open',
    });
    const issue = data().issues.find((i) => i.applianceId === applianceId && i.status === 'open')!;
    await as('member');
    await services.repairs.create({
      applianceId,
      issueId: issue.id,
      problem: 'Leaks',
      status: 'repaired',
      visitDate: '2026-12-02',
      technicianName: 'Ali',
      diagnosis: 'Hose',
      replacedComponents: [],
      labourCost: 0,
      partsCost: 0,
      currency: 'USD',
    });
    expect(data().issues.find((i) => i.id === issue.id)?.status).toBe('open');
  });
});

describe('private records', () => {
  it('hides them, and everything on them, from every other role', async () => {
    const { services, data } = app;
    await as('member');
    const own = await services.appliances.create({ ...oven, isPrivate: true });
    await services.documents.upload(
      { title: 'Secret receipt', type: 'receipt', applianceId: own.id },
      { name: 'receipt.pdf', content: toBytes('%PDF-1.7 secret') },
    );
    await services.purchases.create({ ...lamp, isPrivate: true });
    const document = data().documents.find((d) => d.applianceId === own.id)!;

    for (const role of ['owner', 'admin'] as const) {
      await as(role);
      expect(JSON.stringify(data())).not.toMatch(/Secret receipt|HB1|Lamp/);
      expect(JSON.stringify(await services.auth.exportData())).not.toMatch(/Secret receipt|HB1/);
      await expect(services.appliances.update(own.id, { name: 'X' })).rejects.toMatchObject({
        code: 'not_found',
      });
      await expect(services.documents.open(document.id)).rejects.toMatchObject({
        code: 'not_found',
      });
    }
    // Saving as somebody else must not lose what they cannot see.
    await services.purchases.create(lamp);
    app = await openApp(device);
    await as('member');
    expect(app.data().appliances.some((a) => a.id === own.id)).toBe(true);
    expect(app.data().purchases.filter((p) => p.productName === 'Lamp')).toHaveLength(2);
    await app.services.documents.open(document.id);
  });

  it('can be shared and hidden again by the person who added them only', async () => {
    const { services, data } = app;
    await as('member');
    const own = await services.appliances.create({ ...oven, isPrivate: true });
    await services.sharing.setPrivate('appliances', own.id, false);
    await as('owner');
    expect(names(data().appliances)).toContain('Oven');
    await expect(services.sharing.setPrivate('appliances', own.id, true)).rejects.toMatchObject(
      forbidden,
    );
    await services.appliances.update(own.id, { isPrivate: true });
    expect(names(data().appliances)).toContain('Oven');
    await services.documents.addManualLink({
      title: 'Manual',
      url: 'https://a.example/m',
      applianceId: own.id,
    });
    await as('member');
    await expect(services.sharing.setPrivate('appliances', own.id, true)).rejects.toMatchObject(
      conflict,
    );
  });
});

describe('joining and leaving', () => {
  const inviteAnyone = async (role: 'admin' | 'member' = 'member') => {
    await signUp('Amina');
    await app.services.household.rename('Lake House');
    await app.services.appliances.create({ ...oven, name: 'Shared Oven' });
    return (await app.services.household.invite({ role })).code;
  };

  it('joins once with a link and shares the records', async () => {
    const { services, data } = app;
    const code = await inviteAnyone();
    await signUp('Bilal');
    expect(await services.household.getInvitation(code)).toEqual({
      householdName: 'Lake House',
      invitedBy: 'Amina',
      role: 'member',
    });
    await services.household.join(code);
    expect(data().householdName).toBe('Lake House');
    expect(names(data().appliances)).toEqual(['Shared Oven']);
    expect(data().households.map((h) => [h.name, h.role])).toEqual([
      ["Bilal's Household", 'owner'],
      ['Lake House', 'member'],
    ]);
    expect(data().invitations).toEqual([]);

    app = await openApp(device);
    expect(app.data().householdName).toBe('Lake House');

    await app.services.auth.signOut();
    await app.services.auth.signUp('Carl', 'carl@example.com', 'long-pass-1');
    await expect(app.services.household.join(code)).rejects.toMatchObject({ code: 'not_found' });
  });

  it('accepts an email invitation only for that address', async () => {
    const { services, data } = app;
    await signUp('Amina');
    const { code } = await services.household.invite({ email: 'Bilal@Example.com', role: 'admin' });
    await signUp('Carl');
    await expect(services.household.join(code)).rejects.toMatchObject(forbidden);
    await signUp('Bilal');
    await services.household.join(code);
    expect(data().members.find((m) => m.name === 'Bilal')?.role).toBe('admin');
  });

  it('refuses withdrawn, expired and made-up invitations', async () => {
    const { services } = app;
    const code = await inviteAnyone();
    await services.household.cancelInvitation(code);
    const expired = (await services.household.invite({ role: 'member' })).code;
    device.saved.forEach((value, key) =>
      device.saved.set(key, value.replace(/"expiresOn":"[^"]+"/g, '"expiresOn":"2020-01-01"')),
    );
    await signUp('Bilal');
    for (const bad of [code, expired, 'hh-1.guess', '']) {
      await expect(services.household.join(bad)).rejects.toMatchObject({ code: 'not_found' });
    }
  });

  it('takes private records along when leaving and leaves shared ones behind', async () => {
    const { services, data } = app;
    const code = await inviteAnyone();
    await signUp('Bilal');
    await services.household.join(code);
    const own = await services.appliances.create({
      ...oven,
      name: 'Private Oven',
      isPrivate: true,
    });
    await services.appliances.setImage(own.id, {
      name: 'photo.png',
      content: toBytes('\x89PNG\r\n\x1a\n...'),
    });
    await services.appliances.create({ ...oven, name: 'Second Oven' });
    await services.household.leave();
    expect(data().householdName).toBe("Bilal's Household");
    expect(names(data().appliances)).toEqual(['Private Oven']);
    await services.appliances.openImage(own.id);

    await signIn('Amina');
    expect(names(data().appliances).sort()).toEqual(['Second Oven', 'Shared Oven']);
    expect(data().members).toHaveLength(1);
    expect(data().appliances.every((a) => a.createdBy === app.auth().user?.id)).toBe(true);
    expect(
      [...device.saved.entries()].find(([, v]) => v.includes('Lake House'))?.[1],
    ).not.toContain('Private Oven');
  });

  it('cuts off a removed member', async () => {
    const { services, data } = app;
    const code = await inviteAnyone();
    await signUp('Bilal');
    await services.household.join(code);
    const bilal = app.auth().user!;
    const lakeHouse = data().householdId;
    await signIn('Amina');
    await services.household.remove(bilal.id);
    await signIn('Bilal');
    expect(data().households.map((h) => h.name)).toEqual(["Bilal's Household"]);
    await expect(services.household.switchTo(lakeHouse)).rejects.toMatchObject({
      code: 'not_found',
    });
    await expect(services.household.readRecords(lakeHouse)).rejects.toMatchObject({
      code: 'not_found',
    });
  });

  it('keeps several households apart, with reminders per person', async () => {
    const { services, data } = app;
    await signUp('Amina');
    await services.purchases.create(lamp);
    const first = data().householdId;
    await services.household.create('Office');
    expect(data().purchases).toEqual([]);
    expect((await services.household.readRecords(first)).purchases).toHaveLength(1);
    expect((await services.auth.exportData()).otherHouseholds).toHaveLength(1);
    await services.household.delete();
    expect(data().householdId).toBe(first);
    expect(data().households).toHaveLength(1);

    await as('owner');
    const ownerReminders = data().reminders.length;
    await services.notifications.markAllRead();
    await as('member');
    expect(ownerReminders).toBeGreaterThan(0);
    expect(data().reminders.length).toBeGreaterThan(0);
    await as('owner');
    expect(data().notifications.every((n) => n.read)).toBe(true);
  });

  it('does not delete the account of an owner others depend on', async () => {
    const { services } = app;
    const code = await inviteAnyone();
    await signUp('Bilal');
    await services.household.join(code);
    await signIn('Amina');
    await expect(services.auth.deleteAccount()).rejects.toMatchObject(conflict);
    expect(app.auth().user?.name).toBe('Amina');

    await signIn('Bilal');
    await services.appliances.create({ ...oven, name: 'Private Oven', isPrivate: true });
    await services.auth.deleteAccount();
    expect([...device.saved.values()].join()).not.toMatch(/Bilal|Private Oven/);
    await signIn('Amina');
    await services.auth.deleteAccount();
    expect([...device.saved.values()].join()).not.toMatch(/Amina|Lake House/);
  });
});

it('opens data saved before sharing existed, with its files', async () => {
  await signUp('Amina');
  await app.services.appliances.create(oven);
  const userId = app.auth().user!.id;
  const key = `homekeep.v1.workspace.${userId}`;
  const old = JSON.parse(device.saved.get(key)!);
  delete old.invitations;
  delete old.appliances[0].createdBy;
  old.members.push({
    userId: 'usr-x',
    name: 'Old',
    email: 'old@example.com',
    role: 'member',
    invitationStatus: 'pending',
  });
  old.notifications = [
    {
      id: 'n1',
      title: 'Old note',
      body: 'x',
      createdAt: '2026-12-01',
      read: false,
      targetPath: '/',
    },
  ];
  device.saved.set(key, JSON.stringify(old));
  device.saved.delete('homekeep.v1.memberships');
  [...device.saved.keys()]
    .filter((k) => k.includes('.personal.'))
    .forEach((k) => device.saved.delete(k));

  app = await openApp(device);
  expect(app.data().appliances).toMatchObject([{ name: 'Oven', createdBy: userId }]);
  expect(app.data().members).toHaveLength(1);
  expect(app.data().invitations).toMatchObject([{ email: 'old@example.com' }]);
  expect(app.data().notifications.map((n) => n.title)).toContain('Old note');
});
