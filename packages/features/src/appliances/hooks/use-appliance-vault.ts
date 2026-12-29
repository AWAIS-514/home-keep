import { useRef, useState } from 'react';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import {
  type ApplianceStatus,
  getTodayIso,
  type HomeKeepServices,
  useAppStateStore,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import type { ServiceRun } from '../../service-run.types';

export function useApplianceVault(services: HomeKeepServices, run: ServiceRun) {
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const user = useAuthStore((s) => s.user);
  const selectedRoom = useAppStateStore((s) => s.selectedRoomFilter);
  const setSelectedRoom = useAppStateStore((s) => s.setSelectedRoomFilter);
  const searchQuery = useAppStateStore((s) => s.searchQuery);
  const setSearchQuery = useAppStateStore((s) => s.setSearchQuery);

  const addSheetRef = useRef<BottomSheetModal | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | ApplianceStatus>('all');

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Appliance');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [room, setRoom] = useState('Kitchen');
  const [status, setStatus] = useState<ApplianceStatus>('active');
  const [purchaseDate, setPurchaseDate] = useState(getTodayIso());
  const [installationDate, setInstallationDate] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const openAddSheet = () => {
    setFormError('');
    addSheetRef.current?.present();
  };

  const closeAddSheet = () => {
    addSheetRef.current?.dismiss();
  };

  const handleAdd = () => {
    setFormError('');
    if (!name.trim() || !brand.trim() || !model.trim()) {
      setFormError('Product name, brand, and model number are required.');
      return;
    }

    const parsedPrice = purchasePrice.trim() ? Number(purchasePrice) : undefined;
    if (purchasePrice.trim() && (Number.isNaN(parsedPrice) || (parsedPrice ?? 0) < 0)) {
      setFormError('Purchase price must be a valid non-negative number.');
      return;
    }

    void run(async () => {
      await services.appliances.create({
        name: name.trim(),
        category: category.trim() || 'Appliance',
        brand: brand.trim(),
        model: model.trim(),
        serialNumber: serialNumber.trim() || undefined,
        roomLocation: room.trim() || 'Kitchen',
        status,
        purchaseDate: purchaseDate.trim() || undefined,
        installationDate: installationDate.trim() || undefined,
        purchasePrice: parsedPrice,
        currency: user?.preferredCurrency ?? 'USD',
        notes: notes.trim() || undefined,
      });

      setName('');
      setCategory('Appliance');
      setBrand('');
      setModel('');
      setSerialNumber('');
      setRoom('Kitchen');
      setStatus('active');
      setPurchaseDate(getTodayIso());
      setInstallationDate('');
      setPurchasePrice('');
      setNotes('');
      addSheetRef.current?.dismiss();
    }).then((ok) => {
      if (!ok) setFormError('Could not save this appliance.');
    });
  };

  const rooms = ['All', ...Array.from(new Set(appliances.map((a) => a.roomLocation)))];

  const filtered = appliances.filter((item) => {
    const roomOk = selectedRoom === 'All' || item.roomLocation === selectedRoom;
    const statusOk = statusFilter === 'all' || item.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const qOk =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q) ||
      (item.serialNumber?.toLowerCase().includes(q) ?? false);
    return roomOk && statusOk && qOk;
  });

  return {
    rooms,
    filtered,
    selectedRoom,
    setSelectedRoom,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    addSheetRef,
    openAddSheet,
    closeAddSheet,
    name,
    setName,
    category,
    setCategory,
    brand,
    setBrand,
    model,
    setModel,
    serialNumber,
    setSerialNumber,
    room,
    setRoom,
    status,
    setStatus,
    purchaseDate,
    setPurchaseDate,
    installationDate,
    setInstallationDate,
    purchasePrice,
    setPurchasePrice,
    notes,
    setNotes,
    formError,
    handleAdd,
  };
}
