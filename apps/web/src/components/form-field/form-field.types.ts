export interface BaseFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /** Takes the full width of a form grid. */
  wide?: boolean;
}

export interface SelectOption {
  value: string;
  label: string;
}
