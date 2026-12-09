import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Link01Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from '@hugeicons-pro/core-stroke-standard';
import Mention from '@tiptap/extension-mention';
import { Placeholder } from '@tiptap/extensions';
import { PluginKey } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { exitSuggestion, type SuggestionProps } from '@tiptap/suggestion';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ButtonBase } from '@/components/atoms/Button';
import { InputBase } from '@/components/atoms/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/atoms/Popover';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import {
  RichTextEditorPropsSchema,
  RichTextEditorValueSchema,
  richTextEditorMeta,
  type Variable,
} from './RichTextEditor.schema';
import { fromEditorHtml, isBlankHtml, toEditorHtml } from './richTextHtml';

const variableKey = new PluginKey('variable');

/** Figma "Email builder / Shared template": regular-weight {{Label}} chips in brand tints. */
const chipClass =
  'mb-px inline-block rounded-chip border border-brand-200 bg-brand-50 px-[5px] leading-[19px] text-brand-700 dark:border-brand-700 dark:bg-brand-700/20 dark:text-brand-200';

/** Figma body text: 14/20, paragraphs one blank line apart, 20px in from the box. */
const contentClass = cn(
  'px-5 pb-4 text-p-sm text-neutral-700 outline-none dark:text-foreground',
  '[&>*+*]:mt-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_ul]:list-disc [&_ul]:ps-5 [&_li+li]:mt-1',
  '[&_a]:text-brand-600 [&_a]:underline [&_a]:underline-offset-2',
  '[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-neutral-400 [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]',
);

type Menu = { items: Variable[]; active: number; pick: (item: Variable) => void };

function serialize(editor: Editor): string {
  return editor.isEmpty ? '' : fromEditorHtml(editor.getHTML());
}

function Tool({
  label,
  icon,
  active,
  disabled,
  onClick,
  ...rest
}: {
  label: string;
  icon: IconSvgElement;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <ButtonBase
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      className="text-neutral-700 aria-pressed:bg-neutral-100 aria-pressed:text-foreground dark:text-foreground dark:aria-pressed:bg-muted"
      // Keep the editor's selection: the command refocuses it.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      {...rest}
    >
      <HugeiconsIcon icon={icon} size={16} aria-hidden="true" />
    </ButtonBase>
  );
}

function LinkTool({ editor, active, disabled }: { editor: Editor; active: boolean; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [href, setHref] = useState('');
  const [error, setError] = useState(false);
  const id = useId();

  function apply() {
    const text = href.trim();
    if (!text) return;
    const url = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
    if (!/^(https?:|mailto:)/i.test(url)) {
      setError(true);
      return;
    }
    const chain = editor.chain().focus().extendMarkRange('link');
    if (editor.state.selection.empty && !active) {
      chain.insertContent({ type: 'text', text, marks: [{ type: 'link', attrs: { href: url } }] }).run();
    } else {
      chain.setLink({ href: url }).run();
    }
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setHref((editor.getAttributes('link').href as string | undefined) ?? '');
          setError(false);
        }
      }}
    >
      <PopoverTrigger asChild>
        <Tool label="Link" icon={Link01Icon} active={active} disabled={disabled} />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Link"
        className="flex w-72 flex-col gap-2 rounded-control border-border p-2 shadow-card"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          editor.commands.focus();
        }}
      >
        <InputBase
          aria-label="Link address"
          placeholder="https://"
          className="h-8"
          value={href}
          aria-invalid={error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setHref(event.currentTarget.value);
            setError(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              apply();
            }
          }}
        />
        {error && (
          <p id={`${id}-error`} className="text-p-xs text-danger-600">
            Use a web or email address.
          </p>
        )}
        <div className="flex justify-end gap-2">
          {active && (
            <ButtonBase
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                editor.chain().focus().extendMarkRange('link').unsetLink().run();
                setOpen(false);
              }}
            >
              Remove
            </ButtonBase>
          )}
          <ButtonBase type="button" variant="secondary" size="sm" disabled={!href.trim()} onClick={apply}>
            Apply
          </ButtonBase>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * A Tiptap editor with the Figma "Email builder" toolbar (B, I, U | lists | link) and, with `variables`,
 * a "/" menu that inserts {{variable}} chips. The value is the HTML, with variables written `{{name}}`;
 * Tiptap's schema drops any other markup, so the value never carries scripts or styles. Never submits.
 */
export const RichTextEditor = defineComponent({
  name: 'RichTextEditor',
  tier: 'molecule',
  category: 'field',
  propsSchema: RichTextEditorPropsSchema,
  valueSchema: RichTextEditorValueSchema,
  meta: richTextEditorMeta,
  isEmpty: isBlankHtml,
  render: function RichTextEditorView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      placeholder,
      variables,
      appearance = 'boxed',
      revision,
    } = props;
    const id = useId();
    const locked = Boolean(disabled || readOnly);
    const plain = appearance === 'plain';

    const variablesRef = useRef<readonly Variable[]>(variables ?? []);
    variablesRef.current = variables ?? [];
    const initial = useRef(toEditorHtml(props.value ?? '', variables)).current;
    const valueRef = useRef('');
    const committed = useRef('');

    // The "/" menu: Tiptap positions `menuHost`; React renders the list into it.
    const menuHost = useMemo(() => {
      if (typeof document === 'undefined') return null;
      const host = document.createElement('div');
      host.className = 'z-50';
      return host;
    }, []);
    const [menu, setMenu] = useState<Menu | null>(null);
    const menuRef = useRef(menu);
    menuRef.current = menu;
    const listId = `${id}-variables`;

    const [extensions] = useState(() => [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        trailingNode: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      ...(placeholder ? [Placeholder.configure({ placeholder })] : []),
      ...(variables?.length
        ? [
            Mention.extend({ name: 'variable' }).configure({
              HTMLAttributes: { class: chipClass },
              renderHTML: ({ options, node }) => [
                'span',
                options.HTMLAttributes,
                `{{${String(node.attrs.label ?? node.attrs.id)}}}`,
              ],
              renderText: ({ node }) => `{{${String(node.attrs.id)}}}`,
              deleteTriggerWithBackspace: true,
              suggestion: {
                char: '/',
                pluginKey: variableKey,
                placement: 'bottom-start',
                items: ({ query }) =>
                  variablesRef.current.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
                render: () => {
                  let unmount: (() => void) | undefined;
                  const open = (suggestion: SuggestionProps<Variable>) =>
                    setMenu((previous) => ({
                      items: suggestion.items,
                      active: previous ? Math.min(previous.active, Math.max(suggestion.items.length - 1, 0)) : 0,
                      pick: (item) => suggestion.command({ id: item.value, label: item.label }),
                    }));
                  return {
                    onStart: (suggestion) => {
                      if (menuHost) unmount = suggestion.mount(menuHost);
                      open(suggestion);
                    },
                    onUpdate: open,
                    onKeyDown: ({ event, view }) => keyDown(event, view),
                    onExit: () => {
                      unmount?.();
                      unmount = undefined;
                      setMenu(null);
                    },
                  };
                },
              },
            }),
          ]
        : []),
    ]);

    function keyDown(event: KeyboardEvent, view: EditorView): boolean {
      const current = menuRef.current;
      if (!current) return false;
      if (event.key === 'Escape') {
        exitSuggestion(view, variableKey);
        return true;
      }
      if (current.items.length === 0) return false;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const step = event.key === 'ArrowDown' ? 1 : -1;
        setMenu({ ...current, active: (current.active + step + current.items.length) % current.items.length });
        return true;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        const item = current.items[current.active];
        if (item) current.pick(item);
        return true;
      }
      return false;
    }

    const editor = useEditor({
      extensions,
      content: initial,
      editable: !locked,
      onCreate: ({ editor: created }) => {
        valueRef.current = serialize(created);
        committed.current = valueRef.current;
      },
      onUpdate: ({ editor: updated }) => {
        valueRef.current = serialize(updated);
        ctx.emit(valueRef.current, 'input');
      },
      onBlur: () => {
        if (committed.current === valueRef.current) return;
        committed.current = valueRef.current;
        ctx.emit(valueRef.current, 'commit');
      },
    });

    const state = useEditorState({
      editor,
      selector: ({ editor: current }) => ({
        bold: current?.isActive('bold') ?? false,
        italic: current?.isActive('italic') ?? false,
        underline: current?.isActive('underline') ?? false,
        bulletList: current?.isActive('bulletList') ?? false,
        orderedList: current?.isActive('orderedList') ?? false,
        link: current?.isActive('link') ?? false,
      }),
    });

    const showToolbar = !readOnly;
    const activeOption = menu && menu.items.length > 0 ? `${listId}-${menu.active}` : undefined;

    // Accessibility attributes live on the contenteditable, which Tiptap owns.
    useEffect(() => {
      if (!editor) return;
      editor.setEditable(!locked, false);
      editor.setOptions({
        editorProps: {
          attributes: {
            role: 'textbox',
            'aria-multiline': 'true',
            ...(plain || !label ? { 'aria-label': label ?? 'Message' } : { 'aria-labelledby': `${id}-label` }),
            ...(description ? { 'aria-describedby': `${id}-description` } : {}),
            ...(required ? { 'aria-required': 'true' } : {}),
            ...(readOnly ? { 'aria-readonly': 'true' } : {}),
            ...(disabled ? { 'aria-disabled': 'true' } : {}),
            // A textbox may not carry aria-expanded; the open menu is linked with aria-controls instead.
            ...(menu ? { 'aria-controls': listId } : {}),
            ...(activeOption ? { 'aria-activedescendant': activeOption } : {}),
            class: cn(contentClass, showToolbar ? 'pt-2.5' : 'pt-4'),
          },
        },
      });
    }, [
      editor,
      locked,
      plain,
      label,
      description,
      required,
      readOnly,
      disabled,
      menu,
      activeOption,
      listId,
      id,
      showToolbar,
    ]);

    // A new host revision replaces the text as one undoable step.
    const seenRevision = useRef(revision?.id);
    useEffect(() => {
      if (!editor || !revision || revision.id === seenRevision.current) return;
      seenRevision.current = revision.id;
      editor.commands.setContent(toEditorHtml(revision.value, variablesRef.current), { emitUpdate: false });
      valueRef.current = serialize(editor);
      committed.current = valueRef.current;
      ctx.emit(valueRef.current, 'commit');
    }, [editor, revision, ctx]);

    const toolbar: ReactNode = editor && showToolbar && (
      <div role="group" aria-label="Formatting" className="flex items-center gap-0.5 px-3 pt-2.5">
        <Tool
          label="Bold"
          icon={TextBoldIcon}
          active={state?.bold}
          disabled={locked}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <Tool
          label="Italic"
          icon={TextItalicIcon}
          active={state?.italic}
          disabled={locked}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <Tool
          label="Underline"
          icon={TextUnderlineIcon}
          active={state?.underline}
          disabled={locked}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
        <Tool
          label="Bulleted list"
          icon={LeftToRightListBulletIcon}
          active={state?.bulletList}
          disabled={locked}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
        <Tool
          label="Numbered list"
          icon={LeftToRightListNumberIcon}
          active={state?.orderedList}
          disabled={locked}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />
        <span aria-hidden="true" className="ms-1 me-0.5 h-7 w-px bg-border" />
        <LinkTool editor={editor} active={state?.link ?? false} disabled={locked} />
      </div>
    );

    const body = (
      <div
        data-slot="rich-text-editor"
        className={cn(
          'min-w-0 bg-background',
          !plain &&
            'rounded-control border border-neutral-200 transition-[border-color,box-shadow] focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20',
          disabled && 'opacity-50',
        )}
      >
        {toolbar}
        <EditorContent
          editor={editor}
          className="max-h-[clamp(12rem,42dvh,21rem)] min-h-30 overflow-y-auto [&>.ProseMirror]:min-h-30"
        />
        {menuHost &&
          menu &&
          createPortal(
            <div
              id={listId}
              role="listbox"
              aria-label="Variables"
              className="w-48 rounded-card border border-border bg-popover p-1 text-popover-foreground"
            >
              {menu.items.length === 0 ? (
                <p className="flex h-7 items-center ps-[9px] text-l-compact text-muted-foreground">No variables</p>
              ) : (
                menu.items.map((item, index) => (
                  <div
                    key={item.value}
                    id={`${listId}-${index}`}
                    role="option"
                    // Focus stays in the editor (aria-activedescendant); -1 keeps options out of the Tab order.
                    tabIndex={-1}
                    aria-selected={index === menu.active}
                    className="flex h-7 cursor-pointer items-center rounded-chip ps-[9px] text-l-compact font-medium text-neutral-700 aria-selected:bg-muted dark:text-foreground"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      menu.pick(item);
                    }}
                    onMouseEnter={() => setMenu({ ...menu, active: index })}
                  >
                    {item.label}
                  </div>
                ))
              )}
            </div>,
            menuHost,
          )}
      </div>
    );

    if (plain) return body;

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        {body}
      </FieldFrame>
    );
  },
});
