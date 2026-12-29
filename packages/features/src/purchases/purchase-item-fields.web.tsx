import React from 'react';
import { View } from 'react-native';

import type { Appliance } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { NEW_APPLIANCE, type ItemDraft } from './types/purchase-form.types';
import { usePurchasesWebChrome } from './components/web-chrome';

export function PurchaseItemFields({
  item,
  position,
  appliances,
  onChange,
  onRemove,
}: {
  item: ItemDraft;
  position: number;
  appliances: readonly Appliance[];
  onChange: (patch: Partial<ItemDraft>) => void;
  /** Missing when this is the only line. */
  onRemove?: () => void;
}): React.JSX.Element {
  const { SelectField, TextField, categorySuggestions, createLayoutStyles, roomSuggestions } =
    usePurchasesWebChrome();
  const layout = createLayoutStyles(usePalette());

  return (
    <View style={layout.formCard} role="group" aria-label={`Item ${position}`}>
      <View style={layout.rowBetween}>
        <AppText variant="bodyStrong">Item {position}</AppText>
        {onRemove ? (
          <AppButton
            label="Remove"
            accessibilityLabel={`Remove item ${position}`}
            variant="ghost"
            onPress={onRemove}
          />
        ) : null}
      </View>
      <div className="hk-form">
        <TextField
          label="Product name"
          required
          value={item.name}
          onChange={(name: string) => onChange({ name })}
        />
        <TextField
          label="Brand"
          required
          value={item.brand}
          onChange={(brand: string) => onChange({ brand })}
        />
        <TextField
          label="Model number"
          required={item.link === NEW_APPLIANCE}
          value={item.model}
          onChange={(model: string) => onChange({ model })}
        />
        <TextField
          label="Quantity"
          required
          inputMode="numeric"
          value={item.quantity}
          onChange={(quantity: string) => onChange({ quantity })}
        />
        <TextField
          label="Price for one"
          required
          inputMode="decimal"
          value={item.unitPrice}
          onChange={(unitPrice: string) => onChange({ unitPrice })}
        />
        <SelectField
          label="Appliance profile"
          hint="Needed to track a warranty and repairs"
          placeholder="Not an appliance"
          options={[
            { value: NEW_APPLIANCE, label: '+ Create a new profile' },
            ...appliances.map((a) => ({ value: a.id, label: a.name })),
          ]}
          value={item.link}
          onChange={(link: string) => onChange({ link })}
        />
        {item.link === NEW_APPLIANCE ? (
          <>
            <TextField
              label="Category"
              required
              suggestions={categorySuggestions}
              value={item.category}
              onChange={(category: string) => onChange({ category })}
            />
            <TextField
              label="Room or location"
              required
              suggestions={roomSuggestions}
              value={item.room}
              onChange={(room: string) => onChange({ room })}
            />
          </>
        ) : null}
      </div>
    </View>
  );
}
