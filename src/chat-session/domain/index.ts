export type { Customer, CustomerAddress } from './customer';
export type { Segment, SegmentRule } from './segments';
export { resolveSegmentCustomers } from './segments';
export { DEMO_SEGMENTS } from './fixtures/demo-segments';
export { SEED_TDS_CUSTOMERS } from './fixtures/tds-seed-customers';
export {
  isTdsIsoDate,
  tdsDate,
  tdsLiveSourceNames,
  validTdsScope,
  type TdsChat,
  type TdsLiveScope,
  type TdsLiveSource,
  type TdsQuestion,
  type TdsScope,
  type TdsWorkingPending,
} from './tds';
