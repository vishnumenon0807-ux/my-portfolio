// A small JavaScript copy of the SQL guardrail's rules, for the demo only.
// The real project parses the query with sqlglot instead of regexes.

export const RESTRICTED_TABLES = ['user_credentials', 'payroll'];

const WRITE_WORDS = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|GRANT|MERGE)\b/;

// Remove string literals and comments so words inside them don't trigger rules.
export function stripLiterals(sql) {
  return sql
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ');
}

// Returns a list of reasons the query is blocked. Empty list means allowed.
// Returns null for an empty query.
export function checkQuery(sql, restricted = RESTRICTED_TABLES) {
  const q = stripLiterals(sql);
  const upper = q.toUpperCase().trim();
  if (!upper) return null;

  const reasons = [];
  const first = (upper.match(/^[A-Z]+/) || [''])[0];
  if (first !== 'SELECT' && first !== 'WITH') {
    reasons.push(`Not a SELECT: it starts with ${first || 'something else'}`);
  } else {
    const write = upper.match(WRITE_WORDS);
    if (write) reasons.push(`Hidden write: a ${write[1]} inside the query`);
  }
  for (const table of restricted) {
    if (new RegExp(`\\b(FROM|JOIN)\\s+${table}\\b`, 'i').test(q)) reasons.push(`Reads restricted table ${table}`);
  }
  if (/;\s*\S/.test(q)) reasons.push('More than one statement');
  if (!/\bLIMIT\s+\d+/.test(upper)) reasons.push('No LIMIT');
  return reasons;
}
