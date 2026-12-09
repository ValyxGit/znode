import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, LockKeyIcon, ViewIcon, ViewOffIcon } from '@hugeicons-pro/core-stroke-standard';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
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
        save: value.saveAs !== undefined,
        saveAs: value.saveAs ?? '',
      },
      open: true,
    };
  return { saved: undefined, draft, open: credentialOptions.length === 0 };
}

function newValue(draft: Draft): ConnectionFormValue {
  const value: ConnectionFormValue = { method: 'new', username: draft.username, password: draft.password };
  if (draft.save) value.saveAs = draft.saveAs.trim();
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
    if (value.saveAs !== undefined && !value.saveAs)
      issues.push({ path: '/saveAs', message: 'Name the credential to save it.' });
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
      providerName,
      providerLogoUrl,
      signInDescription,
    } = props;
    const signInLabel = props.signInLabel ?? (providerName ? `Sign in to ${providerName}` : 'Sign in');
    const id = useId();
    const [initial] = useState(() => initialState(props));
    const [saved, setSaved] = useState<string | undefined>(initial.saved);
    const [draft, setDraft] = useState<Draft>(initial.draft);
    // The sign-in form replaces the list of saved credentials; its ✕ brings the list back.
    const [open, setOpen] = useState(initial.open);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const canGoBack = credentialOptions.length > 0;
    const root = useRef<HTMLDivElement>(null);
    const moved = useRef(false);

    useEffect(() => {
      // Move focus with the view, but only after the user switched it (not on first render).
      if (!moved.current) return;
      moved.current = false;
      const target = open
        ? root.current?.querySelector<HTMLElement>('input:not([type="checkbox"])')
        : root.current?.querySelector<HTMLElement>(`[aria-controls="${id}-sign-in"]`);
      target?.focus();
    }, [open, id]);

    function show(next: boolean) {
      moved.current = true;
      setOpen(next);
    }

    function editDraft(patch: Partial<Draft>) {
      if (readOnly) return;
      const next = { ...draft, ...patch };
      setDraft(next);
      setSaved(undefined);
      ctx.emit(newValue(next), 'input');
    }

    if (open) {
      const field = (name: string, text: string, control: ReactNode) => (
        <div className="flex flex-col gap-1.5">
          <LabelBase htmlFor={`${id}-${name}`} className="leading-5 text-foreground">
            {text}
          </LabelBase>
          {control}
        </div>
      );
      return (
        <div ref={root}>
          <FieldFrame
            variant="question"
            label={signInLabel}
            description={signInDescription}
            required={required && !canGoBack}
            labelId={`${id}-sign-in-label`}
            descriptionId={`${id}-sign-in-description`}
            leading={
              <span className="mt-px flex size-8 shrink-0 items-center justify-center rounded-[5px] border border-neutral-200 bg-background text-neutral-700 dark:border-border dark:text-foreground">
                {providerLogoUrl ? (
                  <img src={providerLogoUrl} alt="" className="size-5 object-contain" />
                ) : (
                  <HugeiconsIcon icon={LockKeyIcon} size={16} aria-hidden="true" />
                )}
              </span>
            }
            end={
              canGoBack && (
                <ButtonBase
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="text-neutral-700 dark:text-foreground"
                  aria-label="Back to saved credentials"
                  disabled={disabled}
                  onClick={() => show(false)}
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={16} aria-hidden="true" />
                </ButtonBase>
              )
            }
          >
            <div
              id={`${id}-sign-in`}
              role="group"
              aria-labelledby={`${id}-sign-in-label`}
              aria-describedby={signInDescription ? `${id}-sign-in-description` : undefined}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-3">
                {field(
                  'username',
                  'Username',
                  <InputBase
                    id={`${id}-username`}
                    value={draft.username}
                    autoComplete="username"
                    required={required}
                    disabled={disabled}
                    readOnly={readOnly}
                    onChange={(event) => editDraft({ username: event.currentTarget.value })}
                  />,
                )}
                {field(
                  'password',
                  'Password',
                  <div className="relative">
                    <InputBase
                      id={`${id}-password`}
                      type={passwordVisible ? 'text' : 'password'}
                      className="pe-10"
                      value={draft.password}
                      autoComplete="current-password"
                      required={required}
                      disabled={disabled}
                      readOnly={readOnly}
                      onChange={(event) => editDraft({ password: event.currentTarget.value })}
                    />
                    <ButtonBase
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      className="absolute end-1 top-1 text-neutral-500 dark:text-muted-foreground"
                      aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                      aria-controls={`${id}-password`}
                      aria-pressed={passwordVisible}
                      disabled={disabled}
                      onClick={() => setPasswordVisible(!passwordVisible)}
                    >
                      <HugeiconsIcon icon={passwordVisible ? ViewOffIcon : ViewIcon} size={16} aria-hidden="true" />
                    </ButtonBase>
                  </div>,
                )}
              </div>
              {allowSave && (
                <LabelBase className="w-fit cursor-pointer leading-5 text-foreground">
                  <CheckboxBase
                    checked={draft.save}
                    disabled={disabled}
                    aria-readonly={readOnly || undefined}
                    onChange={(event) => editDraft({ save: event.currentTarget.checked })}
                  />
                  Save this credential
                </LabelBase>
              )}
              {allowSave &&
                draft.save &&
                field(
                  'save-as',
                  'Credential name',
                  <InputBase
                    id={`${id}-save-as`}
                    value={draft.saveAs}
                    required
                    disabled={disabled}
                    readOnly={readOnly}
                    onChange={(event) => editDraft({ saveAs: event.currentTarget.value })}
                  />,
                )}
            </div>
          </FieldFrame>
        </div>
      );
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
        ctx.emit({ method: 'saved', credential: option.value }, 'commit');
      },
    }));

    items.push({
      kind: 'expandable',
      id: 'new',
      label: newLabel,
      shortcut: showShortcuts ? credentialOptions.length + 1 : undefined,
      expanded: false,
      panelId: `${id}-sign-in`,
      onToggle: () => {
        if (readOnly) return;
        show(true);
        if (saved !== undefined) {
          setSaved(undefined);
          ctx.emit(newValue(draft), 'input');
        }
      },
    });

    const describedBy =
      [description && `${id}-description`, showShortcuts && `${id}-shortcuts`].filter(Boolean).join(' ') || undefined;

    return (
      <div ref={root}>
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
      </div>
    );
  },
});
