import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const source = stripTypeScriptTypes(readFileSync('apps/web/src/lib/memory-rate-limiter.server.ts', 'utf8'), { mode: 'transform' });
const { RateLimiterMemory, RateLimiterRes } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('concurrent requests share a budget and visitors have independent budgets', async () => {
  const limiter = new RateLimiterMemory({ points: 5, duration: 600 });
  const results = await Promise.allSettled(Array.from({ length: 8 }, () => limiter.consume('visitor-a')));
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 5);
  assert.equal(results.filter(result => result.status === 'rejected').length, 3);
  assert.ok(results.filter(result => result.status === 'rejected').every(result => result.reason instanceof RateLimiterRes));
  assert.equal((await limiter.consume('visitor-b')).remainingPoints, 4);
});

test('a window resets at its deadline and returns the remaining wait', async () => {
  const originalNow = Date.now;
  let now = 1_000;
  Date.now = () => now;
  try {
    const limiter = new RateLimiterMemory({ points: 1, duration: 10 });
    assert.equal((await limiter.consume('visitor')).msBeforeNext, 10_000);
    now = 5_000;
    await assert.rejects(limiter.consume('visitor'), error => error.msBeforeNext === 6_000 && error.remainingPoints === 0);
    now = 11_000;
    assert.equal((await limiter.consume('visitor')).remainingPoints, 0);
  } finally {
    Date.now = originalNow;
  }
});
