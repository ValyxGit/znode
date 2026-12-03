import microphoneIllustration from "@/assets/illustrations/microphone-permission-ui.webp";
import { Button } from "@/primitives/button";
import { ButtonGroup } from "@/primitives/button-group";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/primitives/dialog";

export function MicrophoneAccessModal({
  open,
  onOpenChange,
  onEnable,
  micId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEnable: () => void;
  micId: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="gap-0 overflow-hidden rounded-tile p-0 shadow-overlay sm:max-w-120"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          document.getElementById(micId)?.focus();
        }}
      >
        <div className="border-b border-border px-6 py-5">
          <DialogTitle className="pr-8 text-h6 font-medium text-foreground">
            Search with your voice
          </DialogTitle>
        </div>
        <div className="px-6 py-4">
          <img
            src={microphoneIllustration}
            alt=""
            width={112}
            height={112}
            className="-ml-6 mb-4 size-28 object-contain"
          />
          <DialogDescription className="text-p-sm text-foreground">
            Allow microphone access to dictate your search.
            <br />
            You can review and edit the text before searching.
          </DialogDescription>
          <p className="mt-4 text-p-sm text-muted-foreground">
            Your browser will ask for permission.
          </p>
        </div>
        <ButtonGroup align="end" className="border-t border-border bg-neutral-50 px-6 py-4">
          <Button variant="secondary" autoFocus onClick={() => onOpenChange(false)}>
            Not now
          </Button>
          <Button
            variant="primary"
            className="bg-brand-600 text-white hover:bg-brand-700"
            onClick={onEnable}
          >
            Enable microphone
          </Button>
        </ButtonGroup>
      </DialogContent>
    </Dialog>
  );
}
