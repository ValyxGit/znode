import { Fragment, useId, useState, type ReactNode } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { StatusBadgeBase } from '@/components/atoms/StatusBadge';
import { SummaryMetricsBase } from '@/components/atoms/SummaryMetrics';
import { DataTableBase, type DataTableFile } from '@/components/molecules/DataTableBase';
import { SpreadsheetPanel } from '@/components/molecules/Spreadsheet';
import { defineComponent } from '@/contract';
import { EvidencePanelPropsSchema, evidencePanelMeta } from './EvidencePanel.schema';

const heading = 'text-label text-foreground';

/**
 * Figma "Source evidence panel": a bordered summary, then sections 20px apart (heading, 8px, table).
 * The pane around it, with its title and close button, is the host's.
 */
export const EvidencePanel = defineComponent({
  name: 'EvidencePanel',
  tier: 'organism',
  category: 'display',
  propsSchema: EvidencePanelPropsSchema,
  meta: evidencePanelMeta,
  render: function EvidencePanelView({ props, ctx }) {
    const { summary, sections = [], footnote, detailsUrl, detailsLabel = 'Open details', baseUrl } = props;
    const id = useId();
    const [file, setFile] = useState<DataTableFile | null>(null);

    const sectionNodes = sections.map((section, index) => (
      <div key={`${section.label}-${index}`} className="flex min-w-0 flex-col gap-2">
        <div>
          <h3 id={`${id}-section-${index}`} className={heading}>
            {section.label}
          </h3>
          {section.description && (
            <p id={`${id}-section-${index}-description`} className="text-description text-muted-foreground">
              {section.description}
            </p>
          )}
        </div>
        <DataTableBase
          columns={section.columns}
          rows={section.rows}
          emptyMessage={section.emptyMessage}
          fileBaseUrl={baseUrl}
          onPreviewFile={setFile}
          labelledBy={`${id}-section-${index}`}
          describedBy={section.description ? `${id}-section-${index}-description` : undefined}
        />
        {index === sections.length - 1 && footnote && <p className="text-p-xs text-muted-foreground">{footnote}</p>}
      </div>
    ));

    const link: ReactNode = detailsUrl && (
      <ButtonBase asChild variant="secondary" className="self-start">
        <a href={detailsUrl} target="_blank" rel="noreferrer">
          {detailsLabel}
        </a>
      </ButtonBase>
    );
    const last = sectionNodes.pop();

    return (
      <article className="flex min-w-0 flex-col gap-5">
        <section
          aria-labelledby={`${id}-summary`}
          className="flex min-w-0 flex-col gap-3 rounded-card border border-border bg-background p-4"
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h3 id={`${id}-summary`} className={heading}>
                {summary.label}
              </h3>
              {summary.description && <p className="text-description text-muted-foreground">{summary.description}</p>}
            </div>
            {summary.status && <StatusBadgeBase label={summary.status.label} tone={summary.status.tone} />}
          </div>
          {summary.details && summary.details.length > 0 && (
            <dl className="flex flex-wrap gap-x-6 gap-y-1 text-p-xs text-muted-foreground">
              {summary.details.map((detail, index) => (
                <div key={`${detail.label}-${index}`} className="flex gap-3">
                  <dt>{detail.label}</dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {summary.metrics && (
            <>
              <hr className="border-border" />
              <SummaryMetricsBase metrics={summary.metrics} appearance="plain" />
            </>
          )}
        </section>
        {sectionNodes.map((node, index) => (
          <Fragment key={index}>{node}</Fragment>
        ))}
        {(last || (!sections.length && footnote) || link) && (
          // Figma: the details button sits 16px under the footnote.
          <div className="flex min-w-0 flex-col gap-4">
            {last}
            {!sections.length && footnote && <p className="text-p-xs text-muted-foreground">{footnote}</p>}
            {link}
          </div>
        )}
        <SpreadsheetPanel
          {...ctx.child('sheet')}
          open={file !== null}
          onOpenChange={() => setFile(null)}
          src={file?.url}
          fileName={file?.name}
          format={file?.format}
        />
      </article>
    );
  },
});
