const complaintForm = document.querySelector('#complaintForm');
const formMessage = document.querySelector('#formMessage');
const complaintList = document.querySelector('#complaintList');
const trackResult = document.querySelector('#trackResult');

async function loadComplaints() {
  try {
    const response = await fetch('/api/complaints');
    if (!response.ok) throw new Error('Could not load complaints');

    const complaints = await response.json();

    document.querySelector('#totalCount').textContent = complaints.length;
    document.querySelector('#openCount').textContent =
      complaints.filter(item => item.status !== 'Resolved').length;
    document.querySelector('#resolvedCount').textContent =
      complaints.filter(item => item.status === 'Resolved').length;

    complaintList.innerHTML = complaints.slice(0, 5).map(item => `
      <div class="complaint-item">
        <div>
          <strong>${escapeHtml(item.subject)}</strong>
          <small>
            ${escapeHtml(item.id)} · ${escapeHtml(item.customer)}
            · Priority: ${escapeHtml(item.priority || 'Medium')}
          </small>
        </div>
        <span class="status ${item.status.toLowerCase().replaceAll(' ', '-')}">
          ${escapeHtml(item.status)}
        </span>
      </div>
    `).join('') || '<p class="muted">No complaints registered yet.</p>';

  } catch (error) {
    complaintList.innerHTML =
      '<p class="muted">Unable to load complaints. Please refresh.</p>';
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

complaintForm.addEventListener('submit', async event => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(complaintForm).entries());

  formMessage.textContent = 'Submitting your complaint...';
  formMessage.style.color = '#64748b';

  try {
    const response = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.message || 'Submission failed');

    formMessage.style.color = '#278452';
    formMessage.textContent =
      `Submitted successfully. Your reference number is ${result.id}.`;

    complaintForm.reset();

    await loadComplaints();
    showComplaint(result);

  } catch (error) {
    formMessage.style.color = '#c2413b';
    formMessage.textContent = error.message;
  }
});

function showComplaint(item) {
  trackResult.classList.remove('empty-state');

  trackResult.innerHTML = `
    <div class="result-title">
      ${escapeHtml(item.id)} — ${escapeHtml(item.subject)}
    </div>
    <div class="result-meta">
      Customer: ${escapeHtml(item.customer)}<br/>
      Category: ${escapeHtml(item.category)}<br/>
      Priority: <strong>${escapeHtml(item.priority || 'Medium')}</strong><br/>
      Status: <strong>${escapeHtml(item.status)}</strong>
    </div>
  `;
}

document.querySelector('#trackForm').addEventListener('submit', async event => {
  event.preventDefault();

  const id = new FormData(event.currentTarget)
    .get('complaintId').trim();

  trackResult.textContent = 'Searching...';
  trackResult.classList.add('empty-state');

  try {
    const response = await fetch(
      `/api/complaints/${encodeURIComponent(id)}`
    );

    const result = await response.json();

    if (!response.ok) throw new Error(result.message);

    showComplaint(result);

  } catch (error) {
    trackResult.textContent =
      error.message || 'Unable to find complaint.';
  }
});

document.querySelector('#refreshButton').addEventListener(
  'click',
  loadComplaints
);

loadComplaints();
