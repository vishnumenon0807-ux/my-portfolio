import { describe, expect, it } from 'vitest';
import { checkQuery, treeOf } from './guardrail.js';
import { splitNumber } from './numbers.js';

describe('checkQuery', () => {
  it('allows a plain SELECT with a LIMIT', () => {
    expect(checkQuery("SELECT name FROM customers WHERE city = 'Chennai' LIMIT 50;")).toEqual([]);
  });

  it('blocks a DELETE hidden inside a CTE', () => {
    const reasons = checkQuery('WITH gone AS (DELETE FROM orders RETURNING id) SELECT * FROM gone LIMIT 10;');
    expect(reasons).toContain('Hidden write: a DELETE inside the query');
  });

  it('blocks statements that are not SELECTs', () => {
    expect(checkQuery('DROP TABLE orders;')[0]).toMatch(/^Not a SELECT/);
  });

  it('blocks restricted tables in FROM and JOIN', () => {
    expect(checkQuery('SELECT * FROM user_credentials LIMIT 5')).toContain('Reads restricted table user_credentials');
    expect(checkQuery('SELECT * FROM a JOIN payroll p ON true LIMIT 5')).toContain('Reads restricted table payroll');
  });

  it('blocks a missing LIMIT', () => {
    expect(checkQuery('SELECT * FROM orders;')).toEqual(['No LIMIT']);
  });

  it('ignores keywords inside strings and comments', () => {
    expect(checkQuery("SELECT 'DELETE me' AS note FROM t -- DROP\nLIMIT 1")).toEqual([]);
  });

  it('blocks stacked statements', () => {
    expect(checkQuery('SELECT 1 LIMIT 1; SELECT 2 LIMIT 1')).toContain('More than one statement');
  });

  it('returns null for an empty query', () => {
    expect(checkQuery('   ')).toBeNull();
  });
});

describe('splitNumber', () => {
  it('splits prefix, number and suffix', () => {
    expect(splitNumber('77 to 93%')).toEqual({ pre: '77 to ', num: 93, dec: 0, suf: '%' });
    expect(splitNumber('84.7%')).toEqual({ pre: '', num: 84.7, dec: 1, suf: '%' });
    expect(splitNumber('24 features')).toEqual({ pre: '', num: 24, dec: 0, suf: ' features' });
  });

  it('returns null when there is no trailing number', () => {
    expect(splitNumber('none')).toBeNull();
  });
});

describe('treeOf', () => {
  it('marks a DELETE hidden inside a WITH', () => {
    const t = treeOf('WITH gone AS (DELETE FROM orders RETURNING id) SELECT * FROM gone LIMIT 10;');
    expect(t[0].label).toBe('SELECT');
    const bad = t.filter((n) => n.bad);
    expect(bad.map((n) => n.label)).toEqual(['DELETE']);
    expect(bad[0].depth).toBe(2);
  });
  it('marks nothing in an allowed query, and copes with half-typed ones', () => {
    expect(treeOf('SELECT name FROM customers LIMIT 5').some((n) => n.bad)).toBe(false);
    expect(treeOf('')).toEqual([]);
    expect(() => treeOf('SELECT (((( FROM ) ) )) , JOIN')).not.toThrow();
  });
});
