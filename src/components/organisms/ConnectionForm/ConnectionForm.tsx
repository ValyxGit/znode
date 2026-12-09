import { HugeiconsIcon } from '@hugeicons/react';
import { ViewIcon, ViewOffIcon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { CheckboxBase } from '@/components/atoms/Checkbox';
import { InputBase } from '@/components/atoms/Input';
import { LabelBase } from '@/components/atoms/Label';
import { ChoiceOptionsList, type ChoiceListItem } from '@/components/molecules/ChoiceOptionsList';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { numberShortcutHint } from '@/lib/optionShortcuts';
import {
  ConnectionFormPropsSchema,
  ConnectionFormValueSchema,
  connectionFormMeta,
  type ConnectionFormProps,
  type ConnectionFormValue,
} from './ConnectionForm.schema';

type Draft = { username: string; password: string; save: boolean; saveAs: string };

function initialState({ value, credentialOptions = [] }: ConnectionFormProps) {
  const draft: Draft = { username: '', password: '', save: false, saveAs: '' };
  if (value?.method === 'saved' && credentialOptions.some((option) => option.value === value.credential))
    return { saved: value.credential, draft, open: false };
  if (value?.method === 'new')
    return {
      saved: undefined,
      draft: {
        username: value.username,
        password: value.password,
        save: Boolean(value.saveAs),
        saveAs: value.saveAs ?? '',
      },
      open: true,
    };
  return { saved: undefined, draft, open: credentialOptions.length === 0 };
}

function newValue(draft: Draft): ConnectionFormValue {
  const value: ConnectionFormValue = { method: 'new', username: draft.username, password: draft.password };
  if (draft.save && draft.saveAs.trim()) value.saveAs = draft.saveAs.trim();
  return value;
}

/** Choose a saved credential, or enter a new username and password. Never submits. */
export const ConnectionForm = defineComponent({
  name: 'ConnectionForm',
  tier: 'organism',
  category: 'field',
  propsSchema: ConnectionFormPropsSchema,
  valueSchema: ConnectionFormValueSchema,
  meta: connectionFormMeta,
  isEmpty: (value) => (value.method === 'saved' ? !value.credential : !value.username.trim() && !value.password),
  validateValue: (value, { credentialOptions = [] }): ValueIssue[] => {
    if (value.method === 'saved') {
      return credentialOptions.some((option) => option.value === value.credential)
        ? []
        : [{ path: '/credential', message: 'Choose one of the saved credentials.' }];
    }
    const issues: ValueIssue[] = [];
    if (!value.username.trim()) issues.push({ path: '/username', message: 'Enter a username.' });
    if (!value.password) issues.push({ path: '/password', message: 'Enter a password.' });
    return issues;
  },
  render: function ConnectionFormView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      credentialOptions = [],
      allowSave = false,
      newLabel = 'Enter new credentials',
      showShortcuts = true,
    } = props;
    const id = useId();
    const [initial] = useState(() => initialState(props));
    const [saved, setSaved] = useState<string | undefined>(initial.saved);
    const [draft, setDraft] = useState<Draft>(initial.draft);
    const [open, setOpen] = useState(initial.open);
    const [passwordVisible, setPasswordVisible] = useState(false);

    function editDraft(patch: Partial<Draft>) {
      if (readOnly) return;
      const next = { ...draft, ...patch };
      setDraft(next);
      setSaved(undefined);
      ctx.emit(newValue(next), 'input');
    }

    const items: ChoiceListItem[] = credentialOptions.map((option, index) => ({
      kind: 'preset',
      id: option.value,
      label: option.label,
      hint: option.description,
      disabled: option.disabled,
      shortcut: showShortcuts ? index + 1 : undefined,
      selected: saved === option.value,
      onSelect: () => {
        setSaved(option.value);
        setOpen(false);
        ctx.emit({ method: 'saved', credential: option.value }, 'commit');
      },
    }));

    items.push({
      kind: 'expandable',
      id: 'new',
      label: newLabel,
      shortcut: showShortcuts ? credentialOptions.length + 1 : undefined,
      expanded: open,
      panelId: `${id}-new`,
      onToggle: () => {
        if (readOnly) return;
        const opening = !open;
        setOpen(opening);
        if (opening && saved !== undefined) {
          setSaved(undefined);
          ctx.emit(newValue(draft), 'input');
        }
      },
      panel: (
        <div className="space-y-4 border-t border-border pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <LabelBase htmlFor={`${id}-username`}>Username</LabelBase>
              <InputBase
                id={`${id}-username`}
                className="h-8"
                value={draft.username}
                autoComplete="off"
                disabled={disabled}
                readOnly={readOnly}
                onChange={(event) => editDraft({ username: event.currentTarget.value })}
              />
            </div>
            <div className="space-y-1.5">
              <LabelBase htmlFor={`${id}-password`}>Password</LabelBase>
              <div className="relative">
                <InputBase
                  id={`${id}-password`}
                  type={passwordVisible ? 'text' : 'password'}
                  className="h-8 pe-9"
                  value={draft.password}
                  autoComplete="new-password"
                  disabled={disabled}
                  readOnly={readOnly}
                  onChange={(event) => editDraft({ password: event.currentTarget.value })}
                />
                <ButtonBase
                  type="button"
                  size="icon"
                  className="absolute end-0 top-0 text-muted-foreground"
                  aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                  aria-controls={`${id}-password`}
                  aria-pressed={passwordVisible}
                  disabled={disabled}
                  onClick={() => setPasswordVisible(!passwordVisible)}
                >
                  <HugeiconsIcon icon={passwordVisible ? ViewOffIcon : ViewIcon} aria-hidden="true" />
                </ButtonBase>
              </div>
            </div>
          </div>
          {allowSave && (
            <LabelBase className="w-fit cursor-pointer">
              <CheckboxBase
                checked={draft.save}
                disabled={disabled}
                aria-readonly={readOnly || undefined}
                onChange={(event) => editDraft({ save: event.currentTarget.checked })}
              />
              Save this credential
            </LabelBase>
          )}
          {allowSave && draft.save && (
            <div className="space-y-1.5">
              <LabelBase htmlFor={`${id}-save-as`}>Save as</LabelBase>
              <InputBase
                id={`${id}-save-as`}
                className="h-8"
                value={draft.saveAs}
                placeholder="e.g. GST portal – Mumbai"
                disabled={disabled}
                readOnly={readOnly}
                onChange={(event) => editDraft({ saveAs: event.currentTarget.value })}
              />
            </div>
          )}
        </div>
      ),
    });

    const describedBy =
      [description && `${id}-description`, showShortcuts && `${id}-shortcuts`].filter(Boolean).join(' ') || undefined;

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        {showShortcuts && (
          <p id={`${id}-shortcuts`} className="sr-only">
            {numberShortcutHint}
          </p>
        )}
        <ChoiceOptionsList
          selectable
          numberShortcuts={showShortcuts}
          items={items}
          labelledBy={label ? `${id}-label` : undefined}
          describedBy={describedBy}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
        />
      </FieldFrame>
    );
  },
});
