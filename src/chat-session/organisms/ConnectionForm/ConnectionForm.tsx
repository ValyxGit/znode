import { useId, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { LockKeyIcon, Upload01Icon, ViewIcon, ViewOffIcon } from '@hugeicons-pro/core-stroke-standard';
import { Button } from '@/primitives/button';
import { ButtonGroup } from '@/primitives/button-group';
import { Checkbox } from '@/primitives/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/primitives/dialog';
import { Input } from '@/primitives/input';
import { Label } from '@/primitives/label';
import { ActivityDetails } from '@/chat-session/molecules/ActivityDetails';
import { ChoiceOptionsList } from '@/chat-session/molecules/ChoiceOptionsList';
import { cn } from '@/lib/utils';
import { numberShortcutHint } from '@/chat-session/_internal/optionShortcuts';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { ConnectionFormLlmPropsSchema } from './ConnectionForm.schema';

type Step = 'sign-in' | 'verification' | 'expired' | 'access';
const stepNames = ['Sign in', 'Verify', 'Review access'];
export type SavedCredential = {
  id: string;
  label: string;
  username: string;
  password: string;
};

const useOnce = '__use-credential-once';

function PortalPasswordField({
  id,
  value,
  disabled,
  onChange,
}: {
  id: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>Password</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          className="h-9 pr-10"
          value={value}
          required
          autoComplete="new-password"
          disabled={disabled}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
        <Button
          type="button"
          size="icon"
          className="absolute right-0 top-0 size-9 text-muted-foreground"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-controls={id}
          disabled={disabled}
          onClick={() => setVisible(!visible)}
        >
          <HugeiconsIcon icon={visible ? ViewOffIcon : ViewIcon} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function ConnectionForm({
  period,
  onAnswer,
  onUpload,
  embedded = false,
  portalSelected = false,
  onSelectPortal,
  disabled = false,
  savedAccounts = [],
  preferredCredentialLabel,
  onSaveAccount,
}: {
  period?: string;
  onAnswer: (credentialLabel?: string) => void;
  onUpload: () => void;
  embedded?: boolean;
  portalSelected?: boolean;
  onSelectPortal?: () => void;
  disabled?: boolean;
  savedAccounts?: readonly SavedCredential[];
  preferredCredentialLabel?: string;
  onSaveAccount?: (account: SavedCredential) => void;
}) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    ConnectionFormLlmPropsSchema,
    {
      period,
      embedded,
      portalSelected,
      disabled,
      savedAccounts,
      preferredCredentialLabel,
    },
    'ConnectionForm',
    ConnectionFormLlmPropsSchema,
    diagnostics,
  );
  const descriptionId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const choosingUpload = useRef(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('sign-in');
  const [enteringNew, setEnteringNew] = useState(false);
  const [saveCredential, setSaveCredential] = useState(false);
  const [label, setLabel] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nameError, setNameError] = useState('');
  const preferredAccount = savedAccounts.find(({ label }) => label === preferredCredentialLabel);
  const orderedAccounts = preferredAccount
    ? [preferredAccount, ...savedAccounts.filter(({ id }) => id !== preferredAccount.id)]
    : savedAccounts;
  const entering = enteringNew || savedAccounts.length === 0;
  const canSubmit = !disabled && Boolean(username.trim() && password.trim());
  const current = step === 'sign-in' ? 0 : step === 'access' ? 2 : 1;
  function upload() {
    choosingUpload.current = true;
    setOpen(false);
    onUpload();
  }
  function clearCredentialFields() {
    setSaveCredential(false);
    setLabel('');
    setUsername('');
    setPassword('');
    setNameError('');
  }

  return (
    <>
      {portalSelected ? (
        <section aria-label="External portal sign-in" className="space-y-4">
          <fieldset disabled={disabled} aria-describedby={`${descriptionId}-shortcuts`} className="min-w-0 space-y-1">
            <legend className="mb-1 text-p-sm font-medium">Credential</legend>
            <p id={`${descriptionId}-shortcuts`} className="pb-1 text-p-xs text-muted-foreground">
              {numberShortcutHint}
            </p>
            {preferredCredentialLabel && (
              <p className="pb-1 text-p-xs text-muted-foreground">
                {preferredAccount
                  ? `Workflow credential · ${preferredAccount.label}`
                  : 'The workflow credential is unavailable. Choose a credential to continue.'}
              </p>
            )}
            <ChoiceOptionsList
              composeFieldset={false}
              items={[
                ...orderedAccounts.map((account, index) => ({
                  kind: 'preset' as const,
                  id: account.id,
                  shortcut: index + 1,
                  label: account.label,
                  variant: 'ghost' as const,
                  onSelect: () => onAnswer(account.label),
                })),
                {
                  kind: 'expandable' as const,
                  id: useOnce,
                  shortcut: orderedAccounts.length + 1,
                  label: 'Enter new credentials',
                  variant: 'ghost' as const,
                  expanded: entering,
                  panelId: `${descriptionId}-new-cred`,
                  onToggle: () => setEnteringNew(!enteringNew),
                  panel: (
                    <form
                      aria-label="Enter new credentials"
                      autoComplete="off"
                      className="space-y-4 border-t border-border pt-4"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!canSubmit) return;
                        const name = label.trim();
                        if (saveCredential) {
                          if (!onSaveAccount || !name) return;
                          if (savedAccounts.some((account) => account.label.toLowerCase() === name.toLowerCase())) {
                            setNameError('A credential with this name already exists.');
                            return;
                          }
                          onSaveAccount({
                            id: crypto.randomUUID(),
                            label: name,
                            username: username.trim(),
                            password,
                          });
                        }
                        clearCredentialFields();
                        onAnswer(saveCredential ? name : 'One-time credentials');
                      }}
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor={`${descriptionId}-username`}>Username</Label>
                          <Input
                            id={`${descriptionId}-username`}
                            className="h-9"
                            value={username}
                            required
                            disabled={disabled}
                            onChange={(event) => setUsername(event.currentTarget.value)}
                          />
                        </div>
                        <PortalPasswordField
                          id={`${descriptionId}-password`}
                          value={password}
                          disabled={disabled}
                          onChange={setPassword}
                        />
                      </div>
                      {onSaveAccount && (
                        // eslint-disable-next-line jsx-a11y/label-has-associated-control
                        <label className="flex w-fit cursor-pointer items-center gap-2 text-p-sm font-normal">
                          <Checkbox
                            checked={saveCredential}
                            disabled={disabled}
                            onChange={(event) => {
                              setSaveCredential(event.currentTarget.checked);
                              setNameError('');
                            }}
                          />
                          Save this credential
                        </label>
                      )}
                      {saveCredential && (
                        <div className="space-y-1.5">
                          <Label htmlFor={`${descriptionId}-name`}>Credential name</Label>
                          <Input
                            id={`${descriptionId}-name`}
                            className="h-9"
                            value={label}
                            required
                            disabled={disabled}
                            aria-invalid={Boolean(nameError)}
                            aria-describedby={nameError ? `${descriptionId}-name-error` : undefined}
                            onChange={(event) => {
                              setLabel(event.currentTarget.value);
                              setNameError('');
                            }}
                          />
                          {nameError && (
                            <p id={`${descriptionId}-name-error`} role="alert" className="text-p-xs text-danger-600">
                              {nameError}
                            </p>
                          )}
                        </div>
                      )}
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          variant="primary"
                          disabled={!canSubmit || (saveCredential && !label.trim())}
                        >
                          Submit
                        </Button>
                      </div>
                    </form>
                  ),
                },
              ]}
            />
          </fieldset>
        </section>
      ) : (
        <section
          className={cn('space-y-3', !embedded && 'rounded-card border border-border bg-card p-4')}
          aria-label={embedded ? 'Attached file sources' : 'Connect External portal'}
        >
          {!embedded && <h3 className="text-p-md font-medium">Connect External portal</h3>}
          {!embedded && (
            <p className="text-p-sm text-muted-foreground">
              Retrieve a sample Attached file statement from the simulated External portal.
            </p>
          )}
          {embedded ? (
            <ChoiceOptionsList
              items={[
                {
                  kind: 'preset',
                  id: 'portal',
                  shortcut: 1,
                  leading: (
                    <HugeiconsIcon icon={LockKeyIcon} size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  ),
                  label: 'Connect securely',
                  subLabel: 'Try the External portal connection.',
                  onSelect: () => {
                    if (onSelectPortal) {
                      onSelectPortal();
                      return;
                    }
                    choosingUpload.current = false;
                    setStep('sign-in');
                    setOpen(true);
                  },
                },
                {
                  kind: 'preset',
                  id: 'upload',
                  shortcut: 2,
                  leading: (
                    <HugeiconsIcon icon={Upload01Icon} size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  ),
                  label: 'Upload instead',
                  subLabel: 'Choose a Attached file CSV from your device.',
                  onSelect: upload,
                },
              ]}
            />
          ) : (
            <ButtonGroup orientation="horizontal" className="flex-wrap">
              <Button
                ref={trigger}
                size="sm"
                variant="primary"
                aria-haspopup="dialog"
                disabled={disabled}
                onClick={() => {
                  choosingUpload.current = false;
                  setStep('sign-in');
                  setOpen(true);
                }}
              >
                Connect securely
              </Button>
              <Button size="sm" variant="ghost" disabled={disabled} onClick={upload}>
                Upload instead
              </Button>
            </ButtonGroup>
          )}
        </section>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-h-[85dvh] overflow-y-auto"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (trigger.current?.isConnected && !choosingUpload.current) trigger.current.focus();
          }}
        >
          <DialogTitle className="font-medium">Connect External portal</DialogTitle>
          <DialogDescription>
            Connection simulation · No real credentials or verification codes are needed.
          </DialogDescription>
          <ol
            className="flex flex-wrap gap-x-5 gap-y-2 border-b border-border pb-3 text-p-xs text-muted-foreground"
            aria-label="Connection progress"
          >
            {stepNames.map((name, index) => (
              <li
                key={name}
                aria-current={index === current ? 'step' : undefined}
                className={index === current ? 'font-medium text-foreground' : ''}
              >
                {index < current ? '✓' : index + 1} {name}
              </li>
            ))}
          </ol>
          <div className="space-y-4" aria-live="polite">
            {step === 'sign-in' && (
              <>
                <h2 className="text-p-md font-medium">Sign in to your company’s portal account</h2>
                <p className="text-p-sm text-muted-foreground">
                  In a connected product, sign-in happens in a secure portal window. Continue with the sample account to
                  try the experience here.
                </p>
                <ActivityDetails
                  rows={[
                    ['Company PAN', '•••••1234F · Sample company'],
                    ['Portal', 'External portal'],
                    ['Task', 'Retrieve tax-credit statement'],
                  ]}
                />
                <div className="flex justify-end border-t border-border pt-3">
                  <Button variant="primary" onClick={() => setStep('verification')}>
                    Use sample sign-in
                  </Button>
                </div>
              </>
            )}
            {step === 'verification' && (
              <>
                <h2 className="text-p-md font-medium">Complete sign-in verification</h2>
                <p className="text-p-sm text-muted-foreground">
                  If the portal requests an OTP, CAPTCHA or another check, the user completes it in the secure portal
                  window. Valyx waits for that step.
                </p>
                <p className="rounded-card border border-border bg-muted/30 p-3 text-p-sm" role="status">
                  Waiting for verification · Sample account
                </p>
                <ButtonGroup className="flex-wrap">
                  <Button variant="primary" onClick={() => setStep('access')}>
                    Simulate successful verification
                  </Button>
                  <Button onClick={() => setStep('expired')}>Try expired verification</Button>
                </ButtonGroup>
              </>
            )}
            {step === 'expired' && (
              <>
                <h2 className="text-p-md font-medium">Verification expired</h2>
                <p className="text-p-sm text-danger-700" role="alert">
                  The sample verification timed out. No statement has been retrieved.
                </p>
                <p className="text-p-sm text-muted-foreground">
                  Your conversation and selected customers are still here. Start sign-in again or upload the statement
                  instead.
                </p>
                <ButtonGroup>
                  <Button variant="primary" onClick={() => setStep('sign-in')}>
                    Try again
                  </Button>
                  <Button variant="secondary" onClick={upload}>
                    Upload instead
                  </Button>
                </ButtonGroup>
              </>
            )}
            {step === 'access' && (
              <>
                <h2 className="text-p-md font-medium">Review statement access</h2>
                <ActivityDetails
                  rows={[
                    ['Company PAN', '•••••1234F · Sample company'],
                    ['Statement', 'Attached file'],
                    ['Sample financial year', '2026–27'],
                    ...(period ? [['Comparison period', period] as [string, string]] : []),
                    ['Access', 'Retrieve statement only'],
                  ]}
                />
                <p className="text-p-sm text-muted-foreground">
                  The connected source will return data to this chat when ready. This does not submit anything on your
                  or change portal records.
                </p>
                <div className="flex justify-end border-t border-border pt-3">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setOpen(false);
                      onAnswer();
                    }}
                  >
                    Allow statement retrieval
                  </Button>
                </div>
              </>
            )}
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-3">
            <Button onClick={() => setOpen(false)}>Cancel connection</Button>
            {step !== 'expired' && <Button onClick={upload}>Upload instead</Button>}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
