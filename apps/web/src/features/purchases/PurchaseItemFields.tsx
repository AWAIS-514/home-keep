import React from 'react';
import { View } from 'react-native';

import type { Appliance } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { SelectField, TextField } from '../../components';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { CATEGORY_SUGGESTIONS, ROOM_SUGGESTIONS } from '../appliances/applianceOptions';
import { type ItemDraft, NEW_APPLIANCE } from './usePurchaseForm';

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
  const layout = createWebLayoutStyles(usePalette());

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
          onChange={(name) => onChange({ name })}
        />
        <TextField
          label="Brand"
          required
          value={item.brand}
          onChange={(brand) => onChange({ brand })}
        />
        <TextField
          label="Model number"
          required={item.link === NEW_APPLIANCE}
          value={item.model}
          onChange={(model) => onChange({ model })}
        />
        <TextField
          label="Quantity"
          required
          inputMode="numeric"
          value={item.quantity}
          onChange={(quantity) => onChange({ quantity })}
        />
        <TextField
          label="Price for one"
          required
          inputMode="decimal"
          value={item.unitPrice}
          onChange={(unitPrice) => onChange({ unitPrice })}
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
          onChange={(link) => onChange({ link })}
        />
        {item.link === NEW_APPLIANCE ? (
          <>
            <TextField
              label="Category"
              required
              suggestions={CATEGORY_SUGGESTIONS}
              value={item.category}
              onChange={(category) => onChange({ category })}
            />
            <TextField
              label="Room or location"
              required
              suggestions={ROOM_SUGGESTIONS}
              value={item.room}
              onChange={(room) => onChange({ room })}
            />
          </>
        ) : null}
      </div>
    </View>
  );
}
