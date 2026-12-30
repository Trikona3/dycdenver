import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createSubmissionSchema } from '../apps/web/src/lib/submission-validation.ts';

const schema = createSubmissionSchema(['Gita']);
const eventId = 'nju70ukzm7avpbj';
const registration = {
  type: 'registration', name: "Meera O'Neil", email: 'meera@example.org',
  phone: '(303) 555-0123', event: [eventId], turnstileToken: 'test-token',
};
const enquiry = {
  type: 'enquiry', name: 'Meera', email: 'meera@example.org',
  programme: 'Gita', message: 'Please share the details.', consent: true, turnstileToken: 'test-token',
};
const question = {
  type: 'question', name: '', email: 'meera@example.org', event: eventId,
  question: 'What is the schedule?', turnstileToken: 'test-token',
};

test('remarks are optional, trimmed, and preserve ordinary multilingual text and line breaks', () => {
  assert.equal(schema.parse(registration).remarks, '');
  assert.equal(schema.parse({ ...registration, remarks: '  नमस्ते — I’ll attend.\nThank you!  ' }).remarks, 'नमस्ते — I’ll attend.\nThank you!');
  assert.equal(schema.safeParse({ ...registration, remarks: 'x'.repeat(2000) }).success, true);
  assert.equal(schema.safeParse({ ...registration, remarks: 'x'.repeat(2001) }).success, false);
});

test('registrations accept one or both distinct event IDs and default the pledge to false', () => {
  const secondEventId = 'abcdefghijklmn0';
  assert.deepEqual(schema.parse(registration).event, [eventId]);
  assert.equal(schema.parse(registration).gitaPledge, false);
  assert.deepEqual(schema.parse({ ...registration, event: [eventId, secondEventId], gitaPledge: true }).event, [eventId, secondEventId]);
  for (const events of [[], [eventId, eventId], [eventId, 'abcdefghijklmn0', 'bcdefghijklmn01']]) {
    assert.equal(schema.safeParse({ ...registration, event: events }).success, false);
  }
});

test('HTML, script tags, event handlers and control characters are rejected in every free-text field', () => {
  const fields = [
    [registration, 'name'], [registration, 'phone'], [registration, 'remarks'],
    [enquiry, 'name'], [enquiry, 'phone'], [enquiry, 'message'],
    [question, 'name'], [question, 'question'],
  ];
  const payloads = [
    '<script>alert(1)</script>', '<ScRiPt src="https://evil.example/x.js"></ScRiPt>',
    '<img src=x onerror=alert(1)>', '<svg/onload=alert(1)>',
    '</textarea><script>alert(1)</script>', 'abc\u0000def', 'abc\u001Bdef',
  ];
  for (const [body, field] of fields) {
    for (const payload of payloads) {
      assert.equal(schema.safeParse({ ...body, [field]: payload }).success, false, `${body.type}.${field} must reject ${JSON.stringify(payload)}`);
    }
  }
});

test('server schemas reject malformed types, email, event IDs, empty checks and oversized inputs', () => {
  for (const body of [
    { ...registration, remarks: { script: 'alert(1)' } },
    { ...registration, remarks: ['test'] }, { ...registration, remarks: null },
    { ...registration, name: 'x'.repeat(151) }, { ...registration, phone: 'x'.repeat(31) },
    { ...registration, email: '<script>@example.org' }, { ...registration, event: "' OR 1=1 --" },
    { ...registration, turnstileToken: '' }, { ...registration, turnstileToken: 'x'.repeat(2049) },
    { ...enquiry, consent: false }, { ...enquiry, programme: 'Forged programme' },
    { ...enquiry, message: 'x'.repeat(5001) }, { ...question, question: 'x'.repeat(2001) },
  ]) assert.equal(schema.safeParse(body).success, false);
});

test('only approved fields reach the database; callers cannot add privileged fields', () => {
  const parsed = schema.parse({ ...question, answer: 'Injected answer', answered: true, role: 'admin', id: 'forged', accountId: 'another-account' });
  for (const field of ['answer', 'answered', 'role', 'id', 'accountId']) assert.equal(Object.hasOwn(parsed, field), false);
  assert.equal(schema.parse(enquiry).emailUpdates, false);
  assert.equal(schema.parse(enquiry).smsUpdates, false);
});

test('React text rendering escapes legacy markup and encoded payloads rather than executing them', () => {
  const malicious = '<img src=x onerror=alert(1)><script>alert(1)</script>';
  const output = renderToStaticMarkup(React.createElement('td', null, malicious));
  assert.ok(!output.includes('<script>') && !output.includes('<img'));
  assert.ok(output.includes('&lt;script&gt;'));
  const encoded = '&lt;script&gt;alert(1)&lt;/script&gt;';
  assert.ok(renderToStaticMarkup(React.createElement('td', null, encoded)).includes('&amp;lt;script&amp;gt;'));
});
