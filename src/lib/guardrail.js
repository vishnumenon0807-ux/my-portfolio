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

// A rough tree of the query for the animation: statement, inner statements,
// tables and LIMIT. Each node is { id, parent, depth, label, bad }.
export function treeOf(sql, restricted = RESTRICTED_TABLES) {
  const words = stripLiterals(sql).match(/[A-Za-z_]\w*|\d+|[();,]/g) || [];
  const nodes = [];
  const add = (parent, label, bad = false) => {
    const id = `n${nodes.length}`;
    const depth = parent ? nodes.find((n) => n.id === parent).depth + 1 : 0;
    if (nodes.length < 9 && depth < 4) nodes.push({ id, parent, depth, label, bad });
    return nodes.some((n) => n.id === id) ? id : parent;
  };
  const isWrite = (w) => /^(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|GRANT|MERGE)$/.test(w);
  const first = (words[0] || '').toUpperCase();
  if (!first) return nodes;
  const root = add(null, first === 'WITH' ? 'SELECT' : first, first !== 'SELECT' && first !== 'WITH');
  const stack = [root]; // the statement each open bracket belongs to
  const rootWrite = isWrite(first);
  for (let i = 1; i < words.length; i++) {
    const w = words[i], up = w.toUpperCase(), here = stack[stack.length - 1];
    if (w === '(') {
      const inner = (words[i + 1] || '').toUpperCase();
      if (inner === 'SELECT' || isWrite(inner)) {
        const named = up === '(' && (words[i - 1] || '').toUpperCase() === 'AS';
        const holder = named ? add(here, `WITH ${words[i - 2]}`) : here;
        stack.push(add(holder, inner, isWrite(inner)));
        i++;
      } else stack.push(here);
    } else if (w === ')') { if (stack.length > 1) stack.pop(); }
    else if (['FROM', 'JOIN', 'INTO', 'TABLE'].includes(up) && /^\w/.test(words[i + 1] || '')) {
      const name = words[++i];
      add(here, name, restricted.includes(name.toLowerCase()));
    } else if (up === 'LIMIT' && /^\d+$/.test(words[i + 1] || '')) add(here, `LIMIT ${words[++i]}`);
  }
  if (!rootWrite && !nodes.some((n) => n.label.startsWith('LIMIT'))) add(root, 'no LIMIT', true);
  return nodes;
}
