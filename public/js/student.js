import { request, requireRole, logout } from './api.js';

const session = requireRole('student');

if (session) {
document.querySelector('#student-name').textContent = session.user.name;
document.querySelector('#logout').onclick = logout;

const message = document.querySelector('#message');

const show = (text, type = 'error') => {
message.textContent = text;
message.className = `notice ${type}`;
};

const badge = (status) =>
`<span class="badge ${status.toLowerCase().replace(' ', '-')}">${status}</span>`;

const escape = (value) =>
String(value || '').replace(
/[&<>'"]/g,
char => ({
'&': '&amp;',
'<': '&lt;',
'>': '&gt;',
"'": '&#39;',
'"': '&quot;'
}[char])
);

async function load() {
try {
const { data } = await request('/complaints');
const root = document.querySelector('#complaints');

root.innerHTML = data.complaints.length
?
data.complaints.map(c =>
`<article class="card complaint">
<div>${badge(c.status)}</div>
<h3>${escape(c.title)}</h3>
<p>${escape(c.description)}</p>
<div class="meta">
${escape(c.category)}
${c.location ? ' · ' + escape(c.location) : ''}
· ${new Date(c.createdAt).toLocaleDateString()}
</div>
${c.adminRemark
?
`<p><strong>Admin remark:</strong> ${escape(c.adminRemark)}</p>`
:
''
}
${c.status === 'Pending'
?
`<div class="actions">
<button class="secondary" data-delete="${c._id}">Delete</button>
</div>`
:
''
}
</article>`
).join('')
:
'<p class="muted">You have not submitted any complaints yet.</p>';

document.querySelectorAll('[data-delete]').forEach(btn => {
btn.onclick = async () => {
if (confirm('Delete this pending complaint?')) {
try {
await request('/complaints/' + btn.dataset.delete, {
method: 'DELETE'
});
load();
}
catch (e) {
show(e.message);
}
}
};
});
}
catch (error) {
show(error.message);
}
}

document.querySelector('#complaint-form').addEventListener(
'submit',
async (event) => {
event.preventDefault();

const body = Object.fromEntries(new FormData(event.target));

try {
await request('/complaints', {
method: 'POST',
body: JSON.stringify(body)
});

event.target.reset();
show('Complaint submitted successfully.', 'success');
load();
}
catch (error) {
show(error.message);
}
}
);

load();
}
