let lang = 'ar', page = 'dashboard', uid = 1, q = '', inside = false;
const P = {
  dashboard: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 010 7M18 15c2.5.6 4 2.700 4 6',
  chats: 'M21 12a8 8 0 01-8 8H4l2-3a8 8 0 1115-5zM8 12h.01M12 12h.01M16 12h.01', rooms: 'M3 7V5h6l2 2h10v12H3z', announce: 'M18 9a6 6 0 10-12 0c0 6-3 7-3 8h18c0-1-3-2-3-8M10 21h4',
  maintenance: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', analytics: 'M4 21V11M10 21V4M16 21v-7M22 21V8',
  admins: 'M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM8.500 12l2.500 2.500 4.500-5', audit: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h3', live: 'M13 2L4 14h7l-1 8 10-13h-7z', out: 'M15 4h5v16h-5M10 8l-4 4 4 4M6 12h10'
};
const ico = k => `<svg class="i" viewBox="0 0 24 24"><path d="${P[k]}"/></svg>`;
const face = u => `<img class="av" src="assets/img/a${[0, 1, 0, 3, 4, 3, 2, 1][(u.id - 1) % 8]}.webp" alt="">`;
const who = u => `<span class="who">${face(u)}${esc(u.name)}</span>`;
const T = (a, e) => lang === 'ar' ? a : e;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const now = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

const users = ['Ahmed Samir', 'Mona Adel', 'Youssef Ali', 'Sara Nabil', 'Omar Hany', 'Nour Tarek', 'Karim Fathy', 'Laila Magdy'].map((n, i) => ({
  id: i + 1, name: n, user: n.split(' ')[0].toLowerCase() + (i + 10), mail: n.split(' ')[0].toLowerCase() + '@example.com',
  online: i % 3 === 0, status: i === 6 ? 'banned' : 'active', joined: `2026-1${i % 2}-0${i + 1}`,
  seen: '2026-12-05', msgs: 40 + i * 37, rooms: 1 + i % 4, reacts: 12 + i * 9,
  uuid: `00000000-0000-4000-8000-00000000000${i + 1}`, notes: [], ban: ''
}));
const rooms = [
  { name: 'General Study', type: 'public', owner: 'ahmed10', members: 128, created: '2026-11-18', open: true, last: '2026-12-05' },
  { name: 'Math Club', type: 'private', owner: 'mona11', members: 14, created: '2026-11-22', open: true, last: '2026-12-04' },
  { name: 'Physics', type: 'public', owner: 'youssef12', members: 56, created: '2026-11-25', open: true, last: '2026-12-03' },
  { name: 'omar14 ↔ nour15', type: 'direct', owner: 'omar14', members: 2, created: '2026-12-01', open: true, last: '2026-12-05' }
];
const messages = [
  { room: 'General Study', by: 'sara13', text: 'حد معاه ملخص الفصل التالت؟' },
  { room: 'Math Club', by: 'mona11', text: 'Session starts at 8 pm' },
  { room: 'Physics', by: 'karim16', text: 'spam spam spam' }
];
const sent = [], log = [];
const admins = [{ name: 'boody_3ta', role: 'Super Admin' }, { name: 'vaelor', role: 'Admin' }];
const roles = ['Super Admin', 'Admin', 'Moderator', 'Support', 'Analyst'];
const perms = {
  'Super Admin': ['جميع الصلاحيات', 'All permissions'], Admin: ['إدارة المستخدمين والنظام', 'Users and system'],
  Moderator: ['إدارة المحادثات والمخالفات', 'Chats and violations'], Support: ['مساعدة المستخدمين', 'User support'], Analyst: ['مشاهدة الإحصائيات فقط', 'View statistics only']
};
const sys = { maintenance: false, readonly: false, shutdown: false, msg: '', start: '', end: '', version: '1.0.0' };
const flags = { chat: true, gifs: true, whiteboard: true, library: true, timer: true };

const record = a => log.unshift({ at: now(), who: 'boody_3ta', what: a });
const toast = m => { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(t.h); t.h = setTimeout(() => t.style.display = 'none', 1800); };
const done = a => { record(a); toast(T('تم (تجريبي)', 'Done (demo)')); render(); };

const card = (t, b) => `<div class="card"><h3>${t}</h3>${b}</div>`;
const stats = a => `<div class="grid kpi">${a.map(([l, v, k = 'analytics'], n) => `<div class="card stat c${n % 4}"><i>${ico(k)}</i><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;
const table = (h, r) => r.length ? `<div class="scroll"><table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>` : `<p class="mut">${T('لا توجد بيانات', 'No data')}</p>`;
const chart = (d, l) => { const m = Math.max(...d); return `<div class="bars">${d.map((v, i) => `<div title="${v}"><em>${v}</em><u style="height:${v / m * 105}px;animation-delay:${i * 50}ms"></u><small>${l ? l[i] : i + 1}</small></div>`).join('')}</div>`; };
const area = d => { const m = Math.max(...d), p = d.map((v, i) => [i * 100 + 10, 150 - v / m * 130]); const c = p.map((q, i) => i ? `C${q[0] - 50} ${p[i - 1][1]} ${q[0] - 50} ${q[1]} ${q[0]} ${q[1]}` : `M${q[0]} ${q[1]}`).join(''); return `<svg class="area" viewBox="0 0 620 160" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8b5cf6" stop-opacity=".55"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient></defs><path d="${c}V160H10Z" fill="url(#g)"/><path class="ln" d="${c}"/></svg>`; };
const donut = () => { const t = rooms.length || 1, n = k => rooms.filter(r => r.type === k).length, a = n('public') / t * 100, b = a + n('private') / t * 100; return `<div class="donut" style="background:conic-gradient(#a855f7 0 ${a}%,#3b82f6 ${a}% ${b}%,#22d3ee ${b}% 100%)"><b>${rooms.length}</b></div><div class="legend"><span>Public ${n('public')}</span><span>Private ${n('private')}</span><span>Direct ${n('direct')}</span></div>`; };
const btn = (label, act, arg = '', cls = '') => `<button class="${cls}" data-act="${act}" data-arg="${esc(arg)}">${label}</button>`;
const state = s => ({ active: `<span class="tag ok">${T('نشط', 'Active')}</span>`, banned: `<span class="tag bad">${T('محظور', 'Banned')}</span>`, suspended: `<span class="tag warn">${T('معلّق', 'Suspended')}</span>`, restricted: `<span class="tag warn">${T('ممنوع من الشات', 'Chat restricted')}</span>` })[s];
const conn = o => o ? '<span class="ok">● Online</span>' : '<span class="mut">○ Offline</span>';
const logTable = n => table([T('الوقت', 'Time'), T('المسؤول', 'Admin'), T('الإجراء', 'Action')], log.slice(0, n).map(l => [l.at, l.who, esc(l.what)]));

const userRows = () => table([T('المستخدم', 'User'), 'Username', T('البريد', 'Email'), T('الاتصال', 'Presence'), T('الحساب', 'Account'), T('التسجيل', 'Joined'), ''],
  users.filter(u => (u.name + u.user + u.mail).toLowerCase().includes(q.toLowerCase())).map(u => [who(u), u.user, u.mail, conn(u.online), state(u.status), u.joined, btn(T('إدارة', 'Manage'), 'open', u.id)]));
const msgRows = () => table([T('الغرفة', 'Room'), T('المرسل', 'Sender'), T('الرسالة', 'Message'), ''],
  messages.map((m, i) => [m, i]).filter(([m]) => (m.room + m.by + m.text).toLowerCase().includes(q.toLowerCase())).map(([m, i]) => [esc(m.room), m.by, esc(m.text), btn(T('حذف', 'Delete'), 'delMsg', i, 'd')]));
const roomTable = list => table([T('الغرفة', 'Room'), T('النوع', 'Type'), T('المالك', 'Owner'), T('الأعضاء', 'Members'), T('الإنشاء', 'Created'), T('الحالة', 'Status'), T('آخر نشاط', 'Last activity'), ''],
  list.map(r => { const i = rooms.indexOf(r); return [esc(r.name), r.type, r.owner, r.members, r.created, r.open ? T('مفتوحة', 'Open') : T('مغلقة', 'Closed'), r.last, `${btn(r.open ? T('إغلاق', 'Close') : T('فتح', 'Reopen'), 'toggleRoom', i)} ${btn(T('إزالة عضو', 'Remove member'), 'kick', i)} ${btn(T('حذف', 'Delete'), 'delRoom', i, 'd')}`]; }));

const pages = {
  dashboard: ['لوحة التحكم', 'Dashboard', () => `<div class="hero"><div><h3>${T('أهلاً بك في مركز التحكم', 'Welcome to the Control Center')}</h3><p>${T('تعلم . طور . حقق أهدافك', 'Learn . Grow . Achieve')}</p><div class="bar">${btn(T('إعلان جديد', 'New announcement'), 'go', 'announce', 'p')}${btn(T('المستخدمون', 'Users'), 'go', 'users')}</div></div></div>` + stats([
    [T('إجمالي المستخدمين', 'Total users'), users.length, 'users'], [T('المتصلون الآن', 'Online'), users.filter(u => u.online).length, 'live'],
    [T('جدد اليوم', 'New today'), 2, 'dashboard'], [T('المحظورون', 'Banned'), users.filter(u => u.status === 'banned').length, 'admins'],
    [T('إجمالي الرسائل', 'Total messages'), users.reduce((a, u) => a + u.msgs, 0), 'chats'], [T('المحادثات النشطة', 'Active chats'), rooms.filter(r => r.open).length, 'announce'],
    [T('الغرف النشطة', 'Active rooms'), rooms.filter(r => r.open && r.type !== 'direct').length, 'rooms'],
    [T('حالة الموقع', 'Platform'), sys.shutdown ? T('متوقف', 'Shutdown') : sys.maintenance ? T('صيانة', 'Maintenance') : sys.readonly ? T('قراءة فقط', 'Read-only') : T('يعمل', 'Online'), 'maintenance']]) +
    `<div class="grid wide">${card(T('نمو المستخدمين', 'User growth'), area([3, 5, 4, 7, 9, 8, 12]))}${card(T('توزيع الغرف', 'Room types'), donut())}</div><div class="grid two">${card(T('الأكثر نشاطاً', 'Top users'), table([T('المستخدم', 'User'), T('الرسائل', 'Messages')], [...users].sort((a, b) => b.msgs - a.msgs).slice(0, 4).map(u => [who(u), u.msgs])))}${card(T('نشاط المحادثات', 'Chat activity'), chart([120, 180, 90, 210, 260, 190, 300]))}</div>` +
    card(T('آخر المسجلين', 'Latest users'), table(['Username', T('التسجيل', 'Joined')], [...users].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 4).map(u => [u.user, u.joined]))) +
    card(T('آخر الأحداث الإدارية', 'Recent admin events'), logTable(5)) +
    card(T('تنبيهات النظام', 'System alerts'), `<p class="warn">⚠ ${T('مثال: ارتفاع في أخطاء الاتصال', 'Sample: connection errors rising')}</p>`)],
  users: ['المستخدمون', 'Users', () => card(T('إدارة المستخدمين', 'User management'), `<div class="bar"><input id="q" placeholder="${T('بحث...', 'Search...')}" value="${esc(q)}"></div><div id="list">${userRows()}</div>`)],
  user: ['ملف المستخدم', 'User details', () => { const u = users.find(x => x.id === uid); return `<div class="bar">${btn(T('رجوع', 'Back'), 'go', 'users')}</div><div class="grid two">` +
    card(who(u), table(['', ''], [['Username', u.user], [T('البريد', 'Email'), u.mail], [T('التسجيل', 'Joined'), u.joined], [T('آخر ظهور', 'Last seen'), u.seen], [T('الحساب', 'Account'), state(u.status) + ' ' + esc(u.ban)], ['UUID', u.uuid]])) +
    card(T('النشاط', 'Activity'), table(['', ''], [[T('آخر دخول', 'Last login'), u.seen], [T('الرسائل', 'Messages'), u.msgs], [T('الغرف', 'Rooms'), u.rooms], [T('التفاعلات', 'Reactions'), u.reacts], [T('الاتصال', 'Presence'), conn(u.online)]])) + '</div>' +
    card(T('الإجراءات', 'Actions'), `<div class="form"><label>${T('نوع الحظر', 'Ban type')}<select id="bt"><option value="temp">Temporary Ban</option><option value="perm">Permanent Ban</option><option value="chat">Chat Restriction</option></select></label><label>${T('المدة بالأيام (للمؤقت)', 'Days (temporary)')}<input id="bd" type="number" min="1" value="7"></label><label>${T('السبب', 'Reason')}<input id="br"></label></div><div class="bar" style="margin-top:12px">${btn('Ban', 'ban', '', 'd')}${btn('Unban', 'setStatus', 'active')}${btn('Suspend', 'setStatus', 'suspended')}${btn('Force Logout', 'logout')}</div>`) +
    card(T('رسالة إدارية أو ملاحظة داخلية', 'Admin message or internal note'), `<div class="form"><textarea id="nt" rows="3"></textarea></div><div class="bar" style="margin-top:10px">${btn(T('إرسال رسالة', 'Send message'), 'dm', '', 'p')}${btn(T('حفظ ملاحظة', 'Save note'), 'note')}</div>${u.notes.map(n => `<p>• ${esc(n)}</p>`).join('')}`) +
    card(T('جلسات الدخول', 'Sessions'), table([T('الجهاز', 'Device'), T('آخر نشاط', 'Last active')], u.online ? [['Chrome / Android', u.seen]] : [])); }],
  chats: ['المحادثات', 'Chat management', () => card(T('الرسائل الخاصة', 'Direct messages'), roomTable(rooms.filter(r => r.type === 'direct'))) + card(T('بحث في الرسائل والمحادثات', 'Search messages and chats'), `<div class="bar"><input id="q" placeholder="${T('بحث...', 'Search...')}" value="${esc(q)}"></div><div id="list">${msgRows()}</div>`)],
  rooms: ['الغرف', 'Rooms', () => card(T('الغرف العامة', 'Public rooms'), roomTable(rooms.filter(r => r.type === 'public'))) + card(T('الغرف الخاصة', 'Private rooms'), roomTable(rooms.filter(r => r.type === 'private')))],
  announce: ['الإعلانات', 'Announcements', () => card(T('إرسال جديد', 'New message'), `<div class="form"><label>${T('النوع', 'Type')}<select id="at">${['Global Announcement', 'Maintenance Notice', 'Update Notification', 'User Message', 'Warning'].map(x => `<option>${x}</option>`).join('')}</select></label><label>${T('المستلمون', 'Recipients')}<select id="ar"><option value="all">${T('الكل', 'Everyone')}</option>${users.map(u => `<option>${u.user}</option>`).join('')}</select></label><label>${T('العنوان', 'Title')}<input id="ah"></label><label>${T('المحتوى', 'Content')}<textarea id="ab" rows="4"></textarea></label><label>${T('وقت الإرسال', 'Send at')}<input id="aw" type="datetime-local"></label><label>${T('مدة الظهور بالساعات', 'Visible for (hours)')}<input id="ad" type="number" min="1" value="24"></label><label class="row">${T('إشعار فوري', 'Push notification')}<input id="ap" type="checkbox"></label>${btn(T('إرسال', 'Send'), 'announce', '', 'p')}</div>`) +
    card(T('المرسلة', 'Sent'), table([T('العنوان', 'Title'), T('النوع', 'Type'), T('إلى', 'To'), T('الوقت', 'When'), T('ساعات', 'Hours'), 'Push'], sent.map(s => [esc(s.title), s.type, s.to, esc(s.when), esc(s.hours), s.push ? '✓' : '—'])))],
  maintenance: ['الصيانة', 'Maintenance', () => card(T('التحكم في الموقع', 'Site control'), `<div class="form">${[['maintenance', 'Maintenance Mode'], ['readonly', 'Read-only Mode'], ['shutdown', 'Emergency Shutdown']].map(([k, l]) => `<label class="row">${l}<input type="checkbox" data-sys="${k}" ${sys[k] ? 'checked' : ''}></label>`).join('')}<label>${T('رسالة الصيانة', 'Maintenance message')}<textarea id="mm" rows="3">${esc(sys.msg)}</textarea></label><label>${T('البداية', 'Start')}<input id="ms" type="datetime-local" value="${esc(sys.start)}"></label><label>${T('النهاية', 'End')}<input id="me" type="datetime-local" value="${esc(sys.end)}"></label>${btn(T('حفظ الجدولة', 'Save schedule'), 'schedule', '', 'p')}</div>`) +
    card('Feature Flags', `<div class="form">${Object.keys(flags).map(k => `<label class="row">${k}<input type="checkbox" data-flag="${k}" ${flags[k] ? 'checked' : ''}></label>`).join('')}</div>`) +
    card('Version Control', `<p>${T('الإصدار الحالي', 'Current version')}: <b>${esc(sys.version)}</b></p><div class="bar"><input id="ver" placeholder="1.0.1">${btn(T('نشر إشعار تحديث', 'Publish update notice'), 'version')}</div>`)],
  analytics: ['التقارير', 'Analytics', () => `<div class="bar">${btn(T('تصدير CSV', 'Export CSV'), 'csv', '', 'p')}</div><div class="grid two">${reports.map(r => card(T(r[0], r[1]), chart(r[2], r[3]))).join('')}</div>` + stats([[T('الحسابات المحظورة', 'Banned accounts'), users.filter(u => u.status === 'banned').length]])],
  admins: ['المسؤولون', 'Admin management', () => card(T('المسؤولون', 'Admins'), table([T('الاسم', 'Name'), T('الدور', 'Role')], admins.map((a, i) => [esc(a.name), `<select data-role="${i}">${roles.map(r => `<option ${r === a.role ? 'selected' : ''}>${r}</option>`).join('')}</select>`])) + `<div class="bar" style="margin-top:12px"><input id="an" placeholder="username">${btn(T('إضافة (Support)', 'Add (Support)'), 'addAdmin')}</div>`) + card(T('الصلاحيات', 'Permissions'), table([T('الدور', 'Role'), T('الصلاحيات', 'Permissions')], roles.map(r => [r, T(...perms[r])])))],
  audit: ['سجل العمليات', 'Audit logs', () => card('Admin Activity Log', logTable(500))],
  live: ['النشاط المباشر', 'Live activity', () => card(T('المتصلون الآن', 'Online now'), table(['Username', ''], users.filter(u => u.online).map(u => [u.user, conn(true)]))) + card(T('آخر الرسائل', 'Latest messages'), table([T('الغرفة', 'Room'), T('المرسل', 'Sender'), T('الرسالة', 'Message')], messages.map(m => [esc(m.room), m.by, esc(m.text)])))]
};
const reports = [
  ['مستخدمون جدد يومياً', 'New users per day', [3, 5, 4, 7, 9, 8, 12]],
  ['النشطون أسبوعياً', 'Weekly active users', [40, 52, 61, 58, 70, 83, 91]],
  ['أكثر أوقات الاستخدام', 'Peak hours', [5, 12, 18, 22, 35, 48, 30], ['0h', '4h', '8h', '12h', '16h', '20h', '23h']],
  ['الرسائل يومياً', 'Messages per day', [120, 180, 90, 210, 260, 190, 300]],
  ['أكثر الغرف نشاطاً', 'Most active rooms', [320, 140, 210], ['General', 'Math', 'Physics']],
  ['استخدام أدوات الدراسة %', 'Study tool usage %', [72, 55, 64, 38, 47], ['Timer', 'Tasks', 'Notes', 'Board', 'Library']]
];

const val = id => $('#' + id).value.trim();
const need = v => { if (!v) toast(T('اكتب البيانات المطلوبة', 'Fill in the required fields')); return v; };
const current = () => users.find(u => u.id === uid);
const sure = () => confirm(T('متأكد؟', 'Are you sure?'));
const acts = {
  enter: () => { inside = true; render(); },
  leave: () => { inside = false; render(); },
  lang: () => { lang = T('en', 'ar'); render(); },
  go: p => location.hash = p,
  open: id => { uid = +id; location.hash = 'user'; },
  ban: () => { const u = current(), r = need(val('br')); if (!r || !sure()) return; const t = val('bt'); u.status = t === 'chat' ? 'restricted' : 'banned'; u.ban = r + (t === 'temp' ? ` (${Math.max(1, +val('bd') || 1)}d)` : ''); done(`${t} ban: ${u.user} — ${u.ban}`); },
  setStatus: s => { const u = current(); u.status = s; u.ban = ''; done(`${u.user} → ${s}`); },
  logout: () => { if (!sure()) return; const u = current(); u.online = false; done(`force logout: ${u.user}`); },
  dm: () => { const v = need(val('nt')); if (v) done(`message to ${current().user}: ${v}`); },
  note: () => { const v = need(val('nt')); if (v) { current().notes.push(v); done(`note on ${current().user}`); } },
  delMsg: i => { if (!sure()) return; const [m] = messages.splice(+i, 1); done(`deleted message by ${m.by}`); },
  toggleRoom: i => { const r = rooms[i]; r.open = !r.open; done(`${r.open ? 'reopened' : 'closed'} ${r.name}`); },
  kick: i => { const r = rooms[i], n = prompt('username'); if (n && r.members > 0) { r.members--; done(`removed ${n} from ${r.name}`); } },
  delRoom: i => { if (!sure()) return; const [r] = rooms.splice(+i, 1); done(`deleted room ${r.name}`); },
  announce: () => { const title = need(val('ah')); if (!title || !need(val('ab'))) return; sent.unshift({ title, type: val('at'), to: val('ar'), when: val('aw') || now(), hours: val('ad'), push: $('#ap').checked }); done(`announcement: ${title}`); },
  schedule: () => { const s = val('ms'), e = val('me'); if (s && e && e <= s) return toast(T('النهاية لازم تكون بعد البداية', 'End must be after start')); Object.assign(sys, { msg: val('mm'), start: s, end: e }); done('maintenance schedule saved'); },
  version: () => { const v = need(val('ver')); if (v) { sys.version = v; done(`update notice ${v}`); } },
  addAdmin: () => { const n = need(val('an')); if (n) { admins.push({ name: n, role: 'Support' }); done(`added admin ${n}`); } },
  csv: () => { const rows = [['report', 'label', 'value'], ...reports.flatMap(r => r[2].map((v, i) => [r[1], r[3] ? r[3][i] : i + 1, v]))]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' })); a.download = 'nexus-report.csv'; a.click(); record('exported CSV'); }
};

function render() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('#nav').innerHTML = Object.entries(pages).filter(([k]) => k !== 'user').map(([k, p]) => `<a href="#${k}" class="${k === page || (page === 'user' && k === 'users') ? 'on' : ''}">${ico(k)}${T(p[0], p[1])}</a>`).join('') + `<a href="#" data-act="leave">${ico('out')}${T('خروج', 'Sign out')}</a>`;
  $('#title').textContent = T(pages[page][0], pages[page][1]);
  $('#lang').textContent = T('English', 'العربية');
  $('#demo').textContent = T('بيانات تجريبية', 'Demo data');
  $('#view').innerHTML = pages[page][2]();
  document.body.classList.toggle('locked', !inside);
  $('#lt').textContent = T('تسجيل الدخول', 'Sign in');
  $('#ls').textContent = T('مركز تحكم NEXUS', 'NEXUS Control Center');
  $('#lb').textContent = T('دخول تجريبي', 'Enter demo');
  $('#ln').textContent = T('نسخة عرض: لا يوجد تحقق من الهوية بعد، ولا تُطلب كلمة مرور.', 'Preview build: no authentication yet, no password needed.');
  $('#find').placeholder = T('انتقل إلى...  Ctrl K', 'Jump to...  Ctrl K');
  $('#places').innerHTML = Object.values(pages).map(p => `<option value="${T(p[0], p[1])}">`).join('');
}
function route() { const h = location.hash.slice(1); page = Object.hasOwn(pages, h) ? h : 'dashboard'; q = ''; $('#side').classList.remove('open'); render(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b) { e.preventDefault(); return acts[b.dataset.act](b.dataset.arg); }
  if (e.target.id === 'menu') $('#side').classList.toggle('open');
  else if (!e.target.closest('#side')) $('#side').classList.remove('open');
});
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; $('#list').innerHTML = page === 'users' ? userRows() : msgRows(); } });
document.addEventListener('change', e => {
  const d = e.target.dataset;
  if (d.sys) { if (!sure()) return render(); sys[d.sys] = e.target.checked; done(`${d.sys}: ${e.target.checked}`); }
  if (d.flag) { flags[d.flag] = e.target.checked; done(`flag ${d.flag}: ${e.target.checked}`); }
  if (d.role) { const a = admins[d.role]; a.role = e.target.value; done(`${a.name} role → ${a.role}`); }
});
$('#find').addEventListener('change', e => { const k = Object.keys(pages).find(k => pages[k].slice(0, 2).includes(e.target.value)); if (k) { e.target.value = ''; e.target.blur(); location.hash = k; } });
addEventListener('keydown', e => { if (inside && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#find').focus(); } });
addEventListener('hashchange', route);
route();
