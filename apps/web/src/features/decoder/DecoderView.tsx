import React from 'react';

import {
  DecoderView as FeatureDecoderView,
  DecoderWebChromeProvider,
} from '@homekeep/features';

import {
  ChoicePills,
  DetailList,
  Dialog,
  FormError,
  Icon,
  PageHeader,
  SectionCard,
  SelectField,
  TextAreaField,
  TextField,
  WebLink,
} from '../../components';
import { showToast } from '../../core/feedback';
import { useNavigation } from '../../core/navigation';
import { services, useServiceAction } from '../../core/services';
import { createWebLayoutStyles } from '../../styles/layout.styles';
import { useHouseholdAccess } from '../sharing';

export function DecoderView({
  brand,
  code,
}: {
  brand?: string;
  code?: string;
}): React.JSX.Element {
  const { canEdit } = useHouseholdAccess();

  return (
    <DecoderWebChromeProvider
      value={{
        PageHeader,
        FormError,
        Icon,
        SectionCard,
        SelectField,
        TextField,
        TextAreaField,
        WebLink,
        DetailList,
        Dialog,
        ChoicePills,
        createLayoutStyles: createWebLayoutStyles,
        showToast,
        useNavigation,
        useServiceAction,
        services,
        useCanEditIssue: () => canEdit,
      }}
    >
      <FeatureDecoderView brand={brand} code={code} />
    </DecoderWebChromeProvider>
  );
}
