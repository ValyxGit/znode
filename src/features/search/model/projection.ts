import type { SearchScope } from '../engine';
import { parseUniversalQuery } from '../queryParser';

export function reprojectSearchQuery(query: string, scope: SearchScope) {
  const plan = parseUniversalQuery(query).plan;
  if (!plan) return query;
  const predicate = (node: NonNullable<typeof plan.predicate>): string =>
    node.type === 'predicate'
      ? `${node.kind}.${node.field}:${({ eq: '', gt: '>', gte: '>=', lt: '<', lte: '<=' } as const)[node.operator]}${JSON.stringify(node.value)}`
      : node.type === 'not'
        ? `NOT (${predicate(node.child)})`
        : `(${node.children.map(predicate).join(` ${node.type.toUpperCase()} `)})`;
  const conditions = [
    ...(plan.predicate ? [predicate(plan.predicate)] : []),
    ...plan.textTerms.map((term) => JSON.stringify(term)),
  ].join(' ');
  return scope === 'all'
    ? conditions
    : plan.predicate
      ? `SHOW ${scope} WHERE ${conditions}`
      : `type:${scope} ${conditions}`;
}
