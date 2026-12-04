import type { AttachmentDescriptor } from '@/types/attachments';
/* ---- Types ---- */
export interface ActivityEmail {
  id: string;
  type: 'sent' | 'received';
  activityType?:
    | 'call_log'
    | 'email'
    | 'email_forward'
    | 'email_reply'
    | 'payment_advice_request'
    | 'ptp_update'
    | 'whatsapp_message'
    | 'whatsapp_message_reply'
    | 'workflow_email';
  origin?: 'workflow';
  senderName: string;
  senderEmail: string;
  subject: string;
  recipientCount?: number;
  replyTo?: string;
  bodyPreview: string;
  attachmentCount?: number;
  attachments?: AttachmentDescriptor[];
  sentDate: string;
  deliveredToAll?: boolean;
  seenByAll?: boolean;
  fromEmail?: string;
  toEmail?: string;
  invoiceLinks?: string[];
  creditNoteLinks?: string[];
  customerName?: string;
  bodyFull?: string;
}
