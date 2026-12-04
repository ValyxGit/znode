import { describe, expect, it } from 'vitest';
import { billingDocumentDeleteReason } from './documentDeletion';

describe('billing document deletion', () => {
  it('blocks documents with billing-report provenance regardless of document naming', () => {
    expect(billingDocumentDeleteReason({ billingReportId: 'br7' })).toBe(
      'This invoice was created from a billing report and can’t be deleted.',
    );
    expect(billingDocumentDeleteReason({ billingReportId: 'br7' }, 'credit note')).toBe(
      'This credit note was created from a billing report and can’t be deleted.',
    );
  });
  it('does not restrict independently created documents', () => {
    expect(billingDocumentDeleteReason({})).toBeUndefined();
    expect(billingDocumentDeleteReason({ billingReportId: '' })).toBeUndefined();
  });
});
