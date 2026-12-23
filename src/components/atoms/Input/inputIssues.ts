import type { ValueIssue } from '@/contract';
import type { InputProps } from './Input.schema';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** What is wrong with a typed value for its `inputType`. A blank value has no issues. */
export function inputIssues(value: string, inputType: InputProps['inputType']): ValueIssue[] {
  if (!value.trim()) return [];
  if (inputType === 'email' && !EMAIL.test(value.trim()))
    return [{ path: '/', message: 'Enter a valid email address.' }];
  if (inputType === 'number' && Number.isNaN(Number(value))) return [{ path: '/', message: 'Enter a number.' }];
  if (inputType === 'time' && !TIME.test(value)) return [{ path: '/', message: 'Enter a time as HH:mm.' }];
  return [];
}
