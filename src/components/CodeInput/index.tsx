import React, { forwardRef } from 'react';
import styled from 'styled-components';
import { CODE_LENGTH, sanitizeCode } from '../../utils/signIn';
import { TextInput } from '../ui/style';

const Input = styled(TextInput)`
  width: 9.5em;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.35em;
  text-align: center;
  font-variant-numeric: tabular-nums;
  direction: ltr;
`;

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label: string;
  id?: string;
  invalid?: boolean;
};

/**
 * One-time-code field: numeric keyboard, OS autofill (autocomplete="one-time-code"),
 * and paste of formatted codes ("123 456") — non-digits are dropped.
 */
const CodeInput = forwardRef<HTMLInputElement, Props>(
  ({ value, onChange, disabled, label, id, invalid }, ref) => (
    <Input
      ref={ref}
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern={`[0-9]{${CODE_LENGTH}}`}
      placeholder={'0'.repeat(CODE_LENGTH)}
      aria-label={label}
      aria-invalid={invalid || undefined}
      spellCheck={false}
      value={value}
      disabled={disabled}
      onChange={e => onChange(sanitizeCode(e.target.value))}
    />
  )
);

CodeInput.displayName = 'CodeInput';

export default CodeInput;
