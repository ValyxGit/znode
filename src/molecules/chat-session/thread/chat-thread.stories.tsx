import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { File01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useRef, useState } from 'react';
import { AgentChatTitle } from '../chrome/ChatTitle';
import { TdsChatHeaderActions } from '../chrome/ChatActions';
import { AgentAssistantText } from '../messages/AssistantText';
import { AgentUserMessage } from '../messages/UserMessage';
import { CustomerQuestion } from '../questions/CustomerQuestion';
import { QuestionFrame } from '../questions/QuestionFrame';
import { TdsQuestionChoices as ChoiceQuestion } from '../questions/ChoiceQuestion';
import {
  TdsCardHeader as ChatCardHeader,
  TdsToolStatus as ToolStatus,
  TdsTurnStepper as TurnStepper,
} from '../turns/TurnControls';
import { TdsWorking as WorkingIndicator } from '../turns/WorkingIndicator';
import { EmailDraftCard, type EmailDraftFields } from '../drafts/EmailDraftCard';
import { AgentPromptUploadMenu } from '../composer/PromptAttachments';
import { AgentPromptComposer } from '@/molecules/composer/AgentPromptComposer';
import { AgentConversationLayout, AgentConversationComposer } from '@/molecules/layouts/AgentConversationLayout';
import type { Customer } from '@/models/customers';
import { SEED_TDS_CUSTOMERS } from '@/models/workflows/fixtures';
import type { TdsScope } from '@/models/workflows/tds';

const meta = {
  title: 'Molecules/Chat session/Thread',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Interactive chat **sessions** — composed transcript turns, guided questions, working chrome, and composer. Slot molecules are wired the way valyx-dashboard Home TDS chat does, not as isolated widgets.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const shellClass = 'mx-auto flex h-[min(720px,90vh)] w-full max-w-3xl flex-col border border-border bg-background';

function ThreadChrome({
  title,
  onRename,
  children,
  composer,
}: {
  title: string;
  onRename: (t: string) => void;
  children: ReactNode;
  composer: React.ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <div className={shellClass}>
      <AgentConversationLayout
        contained
        title={title}
        label="Agent conversation"
        heading={heading}
        paneHeader={
          <AgentChatTitle
            title={title}
            onRename={onRename}
            heading={heading}
            actions={<TdsChatHeaderActions onAction={() => undefined} />}
          />
        }
        composer={composer}
      >
        {children}
      </AgentConversationLayout>
    </div>
  );
}

type TdsPhase = 'idle' | 'working' | 'customers' | 'done';

/** User prompt → working → in-thread customer multi-select → scoped assistant reply. */
export const TdsReconciliationTurn: Story = {
  name: 'TDS — scope customers (interactive)',
  render: function Render() {
    const [title, setTitle] = useState('New chat');
    const [phase, setPhase] = useState<TdsPhase>('idle');
    const [composer, setComposer] = useState('');
    const [userLine, setUserLine] = useState<string | null>(null);
    const [scopeLabel, setScopeLabel] = useState<string | null>(null);

    const ask = (text: string) => {
      if (!text.trim()) return;
      setUserLine(text.trim());
      setTitle('Q3 TDS reconciliation');
      setPhase('working');
      window.setTimeout(() => setPhase('customers'), 900);
    };

    return (
      <ThreadChrome
        title={title}
        onRename={setTitle}
        composer={
          <AgentConversationComposer
            label="Follow-up"
            placeholder="Ask Valyx about this reconciliation…"
            value={composer}
            onChange={setComposer}
            onAsk={(v) => {
              if (phase === 'idle') ask(v);
              else setComposer('');
            }}
          />
        }
      >
        {userLine && <AgentUserMessage>{userLine}</AgentUserMessage>}

        {phase === 'working' && (
          <WorkingIndicator
            pending={{ id: 1, kind: 'reconcile', input: userLine ?? '', phase: 0, status: 'running' }}
            onResume={() => undefined}
          />
        )}

        {phase === 'customers' && (
          <QuestionFrame>
            <CustomerQuestion
              customers={[...SEED_TDS_CUSTOMERS] as unknown as Customer[]}
              onAnswer={(names, segmentName) => {
                const label =
                  names === 'all' ? 'All customers' : segmentName ? `Segment · ${segmentName}` : names.join(', ');
                setScopeLabel(label);
                setPhase('done');
              }}
              onOther={(answer) => {
                setScopeLabel(answer);
                setPhase('done');
              }}
            />
          </QuestionFrame>
        )}

        {phase === 'done' && scopeLabel && (
          <>
            <AgentAssistantText
              text={`I'll compare Form 26AS against ledger TDS for ${scopeLabel} in Q3. Upload your statement when you're ready.`}
            />
            <div className="rounded-card border border-border bg-card p-4 shadow-card">
              <ChatCardHeader title="Scope confirmed" icon={File01Icon} description={`Q3 FY26 · ${scopeLabel}`} />
              <ToolStatus state="working">Waiting for Form 26AS upload</ToolStatus>
              <TurnStepper label="Customers" kind="scope" state="complete" />
            </div>
          </>
        )}

        {phase === 'idle' && !userLine && (
          <p className="text-p-sm text-muted-foreground">
            Type e.g. <strong className="font-medium text-foreground">Reconcile Q3 Form 26AS</strong> and send — the
            turn advances like live TDS chat.
          </p>
        )}
      </ThreadChrome>
    );
  },
};

type PeriodPhase = 'idle' | 'choice' | 'done';

/** Guided period pick inside a turn (keyboard shortcuts + submit). */
export const TdsPeriodChoiceTurn: Story = {
  name: 'TDS — period choice (interactive)',
  render: function Render() {
    const [title, setTitle] = useState('Q3 TDS reconciliation');
    const [phase, setPhase] = useState<PeriodPhase>('choice');
    const [composer, setComposer] = useState('');
    const [period, setPeriod] = useState<string | null>(null);
    const scope: TdsScope = {
      start: '2026-07-01',
      end: '2026-09-30',
      customerIds: [],
    };

    return (
      <ThreadChrome
        title={title}
        onRename={setTitle}
        composer={
          <AgentConversationComposer
            label="Follow-up"
            placeholder="Ask Valyx…"
            value={composer}
            onChange={setComposer}
            onAsk={() => setComposer('')}
          />
        }
      >
        <AgentUserMessage>Reconcile Q3 Form 26AS for Acme and Globex.</AgentUserMessage>
        <AgentAssistantText text="Which period should I use for the comparison?" />

        {phase === 'choice' && (
          <QuestionFrame>
            <ChoiceQuestion
              question="period"
              title="Which period should I reconcile?"
              scope={scope}
              onChoose={(answer) => {
                setPeriod(answer);
                setPhase('done');
              }}
            />
          </QuestionFrame>
        )}

        {phase === 'done' && period && (
          <AgentAssistantText text={`Using period: ${period}. Next I'll ask which customers to include.`} />
        )}
      </ThreadChrome>
    );
  },
};

const draftRecipients = [
  { id: 'c1', label: 'Raj Mehta · Billing · raj@acme.example' },
  { id: 'c2', label: 'Priya Shah · AP · ap@globex.example' },
];

/** Collections-style turn: assistant proposes an email draft the user can edit and send. */
export const CollectionsEmailDraftTurn: Story = {
  name: 'Collections — email draft (interactive)',
  render: function Render() {
    const [title, setTitle] = useState('Overdue follow-up');
    const [composer, setComposer] = useState('');
    const [draft, setDraft] = useState<EmailDraftFields>({
      contactId: 'c1',
      subject: 'Outstanding invoices — action needed',
      message: 'Hi — sharing the overdue invoices for your review. Let us know if anything looks off.',
    });

    return (
      <ThreadChrome
        title={title}
        onRename={setTitle}
        composer={
          <AgentConversationComposer
            label="Follow-up"
            placeholder="Reply to Valyx…"
            value={composer}
            onChange={setComposer}
            onAsk={() => setComposer('')}
          />
        }
      >
        <AgentUserMessage>Draft a polite overdue reminder for Acme covering INV-1042 and INV-1048.</AgentUserMessage>
        <AgentAssistantText text="Here's a draft you can edit before sending." />
        <EmailDraftCard
          draft={draft}
          recipients={draftRecipients}
          onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
          onSend={() => undefined}
          coveredItems={
            <ul className="flex flex-wrap gap-2">
              <li className="rounded-chip border border-border px-2 py-1 text-p-xs">INV-1042</li>
              <li className="rounded-chip border border-border px-2 py-1 text-p-xs">INV-1048</li>
            </ul>
          }
        />
      </ThreadChrome>
    );
  },
};

/** Composer accessories on a realistic sticky footer (upload menu on the prompt). */
export const ComposerWithUpload: Story = {
  name: 'Thread — composer + upload',
  render: function Render() {
    const [title, setTitle] = useState('Q3 TDS reconciliation');
    const [composer, setComposer] = useState('');

    return (
      <ThreadChrome
        title={title}
        onRename={setTitle}
        composer={
          <AgentPromptComposer
            compact
            value={composer}
            onChange={setComposer}
            inputLabel="Ask Valyx"
            placeholder="Upload Form 26AS or ask a follow-up…"
            micLabel="Dictate"
            sendLabel="Send"
            leadingActions={<AgentPromptUploadMenu disabled={false} onUpload={() => undefined} />}
            onSubmit={(event) => {
              event.preventDefault();
              setComposer('');
            }}
          />
        }
      >
        <AgentAssistantText text="Use Upload in the composer to attach Form 26AS, then ask a follow-up." />
      </ThreadChrome>
    );
  },
};
