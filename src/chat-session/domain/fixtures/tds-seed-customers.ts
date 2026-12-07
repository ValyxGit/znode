/** Demo customers for legacy TDS choice UI in TurnControls / ChoiceQuestion stories. */
export const SEED_TDS_CUSTOMERS = [
  {
    id: 'apex',
    name: 'Apex Industries',
    tan: 'MUMA12345B',
    contacts: [
      { id: 'priya', name: 'Priya Rao', email: 'priya@apex.example', role: 'Primary billing contact' },
      { id: 'rohan', name: 'Rohan Mehta', email: 'rohan@apex.example', role: 'Accounts payable' },
    ],
  },
  {
    id: 'northstar',
    name: 'Northstar',
    tan: 'DELN23456C',
    contacts: [{ id: 'meera', name: 'Meera Shah', email: 'meera@northstar.example', role: 'Finance' }],
  },
  {
    id: 'meridian',
    name: 'Meridian',
    tan: 'BLRM34567D',
    contacts: [{ id: 'amit', name: 'Amit Verma', email: 'amit@meridian.example', role: 'Accounts payable' }],
  },
] as const;
