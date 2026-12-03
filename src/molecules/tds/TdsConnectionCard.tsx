import { useId, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  LockKeyIcon,
  Upload01Icon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons-pro/core-stroke-standard";
import { Button } from "@/primitives/button";
import { ButtonGroup } from "@/primitives/button-group";
import { Checkbox } from "@/primitives/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/primitives/dialog";
import { Input } from "@/primitives/input";
import { Kbd } from "@/primitives/kbd";
import { Label } from "@/primitives/label";
import { ActivityDetails } from "@/molecules/_stubs/CollectionsActivity";
import { cn } from "@/primitives/utils";
import { tdsNumberShortcutHint } from "./tdsOptionShortcuts";

type Step = "sign-in" | "verification" | "expired" | "access";
const stepNames = ["Sign in", "Verify", "Review access"];
const sourceOptionClass =
  "h-auto min-h-16 w-full items-start justify-start gap-3 whitespace-normal rounded-control px-3 py-3 text-left";

export type TdsSavedPortalAccount = {
  id: string;
  label: string;
  username: string;
  password: string;
};

const useOnce = "__use-credential-once";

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
          type={visible ? "text" : "password"}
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
          aria-label={visible ? "Hide password" : "Show password"}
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

export function TdsConnectionCard({
  period,
  onConnect,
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
  onConnect: (credentialLabel?: string) => void;
  onUpload: () => void;
  embedded?: boolean;
  portalSelected?: boolean;
  onSelectPortal?: () => void;
  disabled?: boolean;
  savedAccounts?: readonly TdsSavedPortalAccount[];
  preferredCredentialLabel?: string;
  onSaveAccount?: (account: TdsSavedPortalAccount) => void;
}) {
  const descriptionId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const choosingUpload = useRef(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("sign-in");
  const [enteringNew, setEnteringNew] = useState(false);
  const [saveCredential, setSaveCredential] = useState(false);
  const [label, setLabel] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [nameError, setNameError] = useState("");
  const preferredAccount = savedAccounts.find(({ label }) => label === preferredCredentialLabel);
  const orderedAccounts = preferredAccount
    ? [preferredAccount, ...savedAccounts.filter(({ id }) => id !== preferredAccount.id)]
    : savedAccounts;
  const entering = enteringNew || savedAccounts.length === 0;
  const canSubmit = !disabled && Boolean(username.trim() && password.trim());
  const current = step === "sign-in" ? 0 : step === "access" ? 2 : 1;
  function upload() {
    choosingUpload.current = true;
    setOpen(false);
    onUpload();
  }
  function clearCredentialFields() {
    setSaveCredential(false);
    setLabel("");
    setUsername("");
    setPassword("");
    setNameError("");
  }

  return (
    <>
      {portalSelected ? (
        <section aria-label="Income Tax Portal sign-in" className="space-y-4">
          <fieldset
            disabled={disabled}
            aria-describedby={`${descriptionId}-shortcuts`}
            className="min-w-0 space-y-1"
          >
            <legend className="mb-1 text-p-sm font-medium">Credential</legend>
            <p id={`${descriptionId}-shortcuts`} className="pb-1 text-p-xs text-muted-foreground">
              {tdsNumberShortcutHint}
            </p>
            {preferredCredentialLabel && (
              <p className="pb-1 text-p-xs text-muted-foreground">
                {preferredAccount
                  ? `Workflow credential · ${preferredAccount.label}`
                  : "The workflow credential is unavailable. Choose a credential to continue."}
              </p>
            )}
            {[...orderedAccounts, { id: useOnce, label: "Enter new credentials" }].map(
              ({ id, label: optionLabel }, index) => {
                const isNew = id === useOnce;
                return (
                  <Button
                    key={id}
                    type="button"
                    variant="ghost"
                    aria-expanded={isNew ? entering : undefined}
                    aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
                    className="h-auto min-h-9 w-full justify-between gap-3 px-2 py-1 text-left text-p-sm font-normal aria-expanded:bg-muted"
                    onClick={() => {
                      if (isNew) setEnteringNew(!enteringNew);
                      else onConnect(optionLabel);
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-3 whitespace-normal">
                      {index < 9 && <Kbd aria-hidden="true">{index + 1}</Kbd>}
                      <span className="min-w-0 break-words">{optionLabel}</span>
                    </span>
                    <HugeiconsIcon
                      icon={isNew && entering ? ArrowDown01Icon : ArrowRight01Icon}
                      size={16}
                      aria-hidden="true"
                    />
                  </Button>
                );
              },
            )}
          </fieldset>
          {entering && (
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
                  if (
                    savedAccounts.some(
                      (account) => account.label.toLowerCase() === name.toLowerCase(),
                    )
                  ) {
                    setNameError("A credential with this name already exists.");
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
                onConnect(saveCredential ? name : "One-time credentials");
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
                <label className="flex w-fit cursor-pointer items-center gap-2 text-p-sm font-normal">
                  <Checkbox
                    checked={saveCredential}
                    disabled={disabled}
                    onChange={(event) => {
                      setSaveCredential(event.currentTarget.checked);
                      setNameError("");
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
                      setNameError("");
                    }}
                  />
                  {nameError && (
                    <p
                      id={`${descriptionId}-name-error`}
                      role="alert"
                      className="text-p-xs text-danger-600"
                    >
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
          )}
        </section>
      ) : (
        <section
          className={cn("space-y-3", !embedded && "rounded-card border border-border bg-card p-4")}
          aria-label={embedded ? "Form 26AS sources" : "Connect Income Tax Portal"}
        >
          {!embedded && <h3 className="text-p-md font-medium">Connect Income Tax Portal</h3>}
          {!embedded && (
            <p className="text-p-sm text-muted-foreground">
              Retrieve a sample Form 26AS statement from the simulated Income Tax Portal.
            </p>
          )}
          <ButtonGroup
            orientation={embedded ? "vertical" : "horizontal"}
            className={embedded ? "w-full" : "flex-wrap"}
          >
            <Button
              ref={trigger}
              size="sm"
              variant={embedded ? "secondary" : "primary"}
              className={embedded ? sourceOptionClass : undefined}
              aria-label={embedded ? "Connect securely" : undefined}
              aria-describedby={embedded ? `${descriptionId}-portal` : undefined}
              aria-haspopup={embedded ? undefined : "dialog"}
              disabled={disabled}
              onClick={() => {
                if (onSelectPortal) {
                  onSelectPortal();
                  return;
                }
                choosingUpload.current = false;
                setStep("sign-in");
                setOpen(true);
              }}
            >
              {embedded && (
                <HugeiconsIcon icon={LockKeyIcon} size={16} className="mt-0.5" aria-hidden="true" />
              )}
              <span className="min-w-0">
                Connect securely
                {embedded && (
                  <span
                    id={`${descriptionId}-portal`}
                    className="mt-1 block text-p-xs font-normal text-muted-foreground"
                  >
                    Try the Income Tax Portal connection.
                  </span>
                )}
              </span>
              {embedded && (
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="ml-auto self-center"
                  aria-hidden="true"
                />
              )}
            </Button>
            <Button
              size="sm"
              variant={embedded ? "secondary" : "ghost"}
              className={embedded ? sourceOptionClass : undefined}
              aria-label={embedded ? "Upload instead" : undefined}
              aria-describedby={embedded ? `${descriptionId}-upload` : undefined}
              disabled={disabled}
              onClick={upload}
            >
              {embedded && (
                <HugeiconsIcon
                  icon={Upload01Icon}
                  size={16}
                  className="mt-0.5"
                  aria-hidden="true"
                />
              )}
              <span className="min-w-0">
                Upload instead
                {embedded && (
                  <span
                    id={`${descriptionId}-upload`}
                    className="mt-1 block text-p-xs font-normal text-muted-foreground"
                  >
                    Choose a Form 26AS CSV from your device.
                  </span>
                )}
              </span>
              {embedded && (
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="ml-auto self-center"
                  aria-hidden="true"
                />
              )}
            </Button>
          </ButtonGroup>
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
          <DialogTitle className="font-medium">Connect Income Tax Portal</DialogTitle>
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
                aria-current={index === current ? "step" : undefined}
                className={index === current ? "font-medium text-foreground" : ""}
              >
                {index < current ? "✓" : index + 1} {name}
              </li>
            ))}
          </ol>
          <div className="space-y-4" aria-live="polite">
            {step === "sign-in" && (
              <>
                <h2 className="text-p-md font-medium">Sign in to your company’s portal account</h2>
                <p className="text-p-sm text-muted-foreground">
                  In a connected product, sign-in happens in a secure portal window. Continue with
                  the sample account to try the experience here.
                </p>
                <ActivityDetails
                  rows={[
                    ["Company PAN", "•••••1234F · Sample company"],
                    ["Portal", "Income Tax Portal"],
                    ["Task", "Retrieve tax-credit statement"],
                  ]}
                />
                <div className="flex justify-end border-t border-border pt-3">
                  <Button variant="primary" onClick={() => setStep("verification")}>
                    Use sample sign-in
                  </Button>
                </div>
              </>
            )}
            {step === "verification" && (
              <>
                <h2 className="text-p-md font-medium">Complete sign-in verification</h2>
                <p className="text-p-sm text-muted-foreground">
                  If the portal requests an OTP, CAPTCHA or another check, the user completes it in
                  the secure portal window. Valyx waits for that step.
                </p>
                <p
                  className="rounded-card border border-border bg-muted/30 p-3 text-p-sm"
                  role="status"
                >
                  Waiting for verification · Sample account
                </p>
                <ButtonGroup className="flex-wrap">
                  <Button variant="primary" onClick={() => setStep("access")}>
                    Simulate successful verification
                  </Button>
                  <Button onClick={() => setStep("expired")}>Try expired verification</Button>
                </ButtonGroup>
              </>
            )}
            {step === "expired" && (
              <>
                <h2 className="text-p-md font-medium">Verification expired</h2>
                <p className="text-p-sm text-danger-700" role="alert">
                  The sample verification timed out. No statement has been retrieved.
                </p>
                <p className="text-p-sm text-muted-foreground">
                  Your conversation and selected customers are still here. Start sign-in again or
                  upload the statement instead.
                </p>
                <ButtonGroup>
                  <Button variant="primary" onClick={() => setStep("sign-in")}>
                    Try again
                  </Button>
                  <Button variant="secondary" onClick={upload}>
                    Upload instead
                  </Button>
                </ButtonGroup>
              </>
            )}
            {step === "access" && (
              <>
                <h2 className="text-p-md font-medium">Review statement access</h2>
                <ActivityDetails
                  rows={[
                    ["Company PAN", "•••••1234F · Sample company"],
                    ["Statement", "Form 26AS"],
                    ["Sample financial year", "2026–27"],
                    ...(period ? [["Comparison period", period] as [string, string]] : []),
                    ["Access", "Retrieve statement only"],
                  ]}
                />
                <p className="text-p-sm text-muted-foreground">
                  Valyx will bring the statement back to this chat for reconciliation. This does not
                  submit a tax return or change portal records.
                </p>
                <div className="flex justify-end border-t border-border pt-3">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setOpen(false);
                      onConnect();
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
            {step !== "expired" && <Button onClick={upload}>Upload instead</Button>}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
