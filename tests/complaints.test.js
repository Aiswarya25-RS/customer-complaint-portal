const test = require('node:test');
const assert = require('node:assert/strict');
const { server } = require('../server');

let baseUrl;

test.before(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => new Promise(resolve => server.close(resolve)));

test('health endpoint returns service status', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
});

test('complaints endpoint returns the initial complaint list', async () => {
  const response = await fetch(`${baseUrl}/api/complaints`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(body));
  assert.ok(body.length >= 2);
});

test('new complaint is created with Submitted status and selected priority', async () => {
  const response = await fetch(`${baseUrl}/api/complaints`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      customer: 'Test User',
      email: 'test@example.com',
      category: 'Service',
      priority: 'High',
      subject: 'Test complaint',
      description: 'A test description.'
    })
  });

  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.status, 'Submitted');
  assert.equal(body.priority, 'High');
  assert.match(body.id, /^LNT-/);
});

test('invalid priority is rejected', async () => {
  const response = await fetch(`${baseUrl}/api/complaints`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      customer: 'Test User',
      email: 'test@example.com',
      category: 'Service',
      priority: 'Critical',
      subject: 'Test complaint',
      description: 'A test description.'
    })
  });

  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, 'Please select a valid complaint priority.');
});

test('invalid complaint is rejected', async () => {
  const response = await fetch(`${baseUrl}/api/complaints`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      customer: '',
      email: 'bad-email'
    })
  });

  assert.equal(response.status, 400);
});
