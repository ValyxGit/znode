import { Workflow, ALL_WEEKDAYS } from "../index";

export // Demo workflows — each demonstrates a different scheduling scenario:
// Demo workflows:
//   wf1 Daily multi-time 9 AM + 5 PM (demonstrates multi-time)
//   wf2 single Daily 9 AM
//   wf3 single Weekly Friday
//   wf4 single Daily weekday-only
//   wf5 single Monthly 1st (Draft)
//   wf6 single Weekly Monday
//   wf7 single Monthly 15th (Paused)
const DEMO_WORKFLOWS: Workflow[] = [
  {
    id: "wf1",
    name: "Payment Reminder",
    description:
      "This is a workflow to send emails to customers who haven't completed the payment against the raised Invoices.",
    lastUpdated: "09 May 2026, 14:13",
    lastUpdatedBy: "Utkarsh Singh",
    lastRunDate: "2026-05-11T09:00:00",
    testRunName: "wonderful_burg",
    testRunDate: "10 May 2026, 18:01",
    status: "Active",
    // Fires twice a day — demonstrates multi-time.
    schedule: {
      frequency: "Daily",
      times: ["09:00", "17:00"],
      weekDay: "Monday",
      dailyDays: ALL_WEEKDAYS,
      monthDate: "1",
    },
    segments: ["Enterprise Customers", "Overdue 30+"],
  },
  {
    id: "wf2",
    name: "Invoice Follow-up",
    description:
      "A reminder workflow for customers who have invoices due to encourage timely payments.",
    lastUpdated: "07 May 2026, 09:30",
    lastUpdatedBy: "Priya Nair",
    lastRunDate: "2026-05-06T09:00:00",
    testRunName: "dynamic_flow",
    testRunDate: "09 May 2026, 10:15",
    status: "Paused",
    schedule: {
      frequency: "Daily",
      times: ["09:00"],
      weekDay: "Monday",
      dailyDays: ALL_WEEKDAYS,
      monthDate: "1",
    },
    segments: ["SMB Customers"],
  },
  {
    id: "wf3",
    name: "Customer Feedback Request",
    description:
      "This workflow is aimed at collecting feedback from customers post-invoice payment.",
    lastUpdated: "05 May 2026, 11:00",
    lastUpdatedBy: "Rahul Mehra",
    lastRunDate: "2026-05-08T10:00:00",
    testRunName: "feedback_collect",
    testRunDate: "06 May 2026, 15:45",
    status: "Active",
    schedule: {
      frequency: "Weekly",
      times: ["10:00"],
      weekDay: "Friday",
      dailyDays: ALL_WEEKDAYS,
      monthDate: "1",
    },
    segments: ["Paid Last 7 Days"],
  },
  {
    id: "wf4",
    name: "Overdue Invoice Alert",
    description:
      "Sends escalation alerts to account managers when invoices become overdue beyond 30 days.",
    lastUpdated: "08 May 2026, 08:45",
    lastUpdatedBy: "Utkarsh Singh",
    lastRunDate: "2026-05-10T17:00:00",
    testRunName: "overdue_alert_v2",
    testRunDate: "08 May 2026, 12:30",
    status: "Active",
    schedule: {
      frequency: "Daily",
      // Three times a day on weekdays only — escalation drumbeat.
      times: ["09:00", "13:00", "17:00"],
      weekDay: "Monday",
      dailyDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      monthDate: "1",
    },
    segments: ["High Value", "Overdue 30+", "Enterprise Customers"],
  },
  {
    id: "wf5",
    name: "New Customer Onboarding",
    description:
      "Automated onboarding sequence for new customers including welcome email and setup tasks.",
    lastUpdated: "10 May 2026, 16:20",
    lastUpdatedBy: "Priya Nair",
    lastRunDate: null,
    testRunName: null,
    testRunDate: null,
    status: "Draft",
    schedule: {
      frequency: "Monthly",
      times: ["09:00"],
      weekDay: "Monday",
      dailyDays: ALL_WEEKDAYS,
      monthDate: "1",
    },
    segments: ["New Customers"],
  },
  {
    id: "wf6",
    name: "Weekly Revenue Recon",
    description:
      "Cross-checks recognised revenue against bank receipts every Monday and flags mismatches to finance.",
    lastUpdated: "06 May 2026, 18:10",
    lastUpdatedBy: "Rahul Mehra",
    lastRunDate: "2026-05-11T06:00:00",
    testRunName: "rev_recon_v3",
    testRunDate: "04 May 2026, 06:05",
    status: "Active",
    schedule: {
      frequency: "Weekly",
      times: ["06:00"],
      weekDay: "Monday",
      dailyDays: ALL_WEEKDAYS,
      monthDate: "1",
    },
    segments: ["Enterprise Customers"],
  },
  {
    id: "wf7",
    name: "Mid-month Subscription Sweep",
    description:
      "Detects subscriptions due for renewal in the next 30 days and triggers a confirmation email.",
    lastUpdated: "03 May 2026, 12:45",
    lastUpdatedBy: "Utkarsh Singh",
    lastRunDate: "2026-04-15T14:00:00",
    testRunName: "sub_sweep",
    testRunDate: "03 May 2026, 14:00",
    status: "Paused",
    schedule: {
      frequency: "Monthly",
      times: ["14:00"],
      weekDay: "Monday",
      dailyDays: ALL_WEEKDAYS,
      monthDate: "15",
    },
    segments: ["SMB Customers", "High Value"],
  },
];
