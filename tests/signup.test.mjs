import test from 'node:test';
import assert from 'node:assert/strict';
import { signupSchema } from '../apps/web/src/lib/signup-validation.ts';

const member = {
  name: '  Meera  ', email: '  MEERA@example.org  ',
  password: 'a long chosen password', passwordConfirm: 'a long chosen password',
  turnstileToken: 'test-token',
};

test('standalone signup accepts a member without an event and normalizes contact fields', () => {
  const result = signupSchema.parse(member);
  assert.equal(result.name, 'Meera');
  assert.equal(result.email, 'meera@example.org');
  assert.equal(result.password, member.password);
  assert.equal(Object.hasOwn(result, 'event'), false);
});

test('signup rejects attempts to grant admin rights, verify an email, or replace an account', () => {
  for (const field of [{ role: 'admin' }, { verified: true }, { id: 'another-account' }, { emailVisibility: true }]) {
    assert.equal(signupSchema.safeParse({ ...member, ...field }).success, false);
  }
});

test('password confirmation is checked and passwords are not trimmed or changed', () => {
  assert.equal(signupSchema.safeParse({ ...member, passwordConfirm: 'a different password' }).success, false);
  assert.equal(signupSchema.safeParse({ ...member, password: 'short', passwordConfirm: 'short' }).success, false);
  const password = '  my long password  ';
  assert.equal(signupSchema.parse({ ...member, password, passwordConfirm: password }).password, password);
});

test('signup rejects invalid contacts, markup, oversized values and missing spam verification', () => {
  for (const data of [
    { name: '' }, { name: '<script>alert(1)</script>' }, { name: 'name\u0000' },
    { email: 'not-an-email' }, { password: 'x'.repeat(129), passwordConfirm: 'x'.repeat(129) },
    { turnstileToken: '' }, { turnstileToken: 'x'.repeat(2049) },
  ]) assert.equal(signupSchema.safeParse({ ...member, ...data }).success, false);
});
