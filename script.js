const SUPABASE_URL = 'https://tgnzjtyznhnmbidpxcda.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_njvcqUW4iyb9eCQn-jAAEQ_YQ8ONUj7';
const TABLE = 'works';
const cloudClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const STORAGE_KEY = 'myReadingArchiveWorks';
const PAIRING_KEY = 'myReadingArchivePairings';
const defaultPairings = ['Gen / No pairing', 'Character A × Character B', 'Character A × Character C'];
let works = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let pairings = JSON.parse(localStorage.getItem(PAIRING_KEY) || JSON.stringify(defaultPairings));
let cloudReady = false;

const $ = id => document.getElementById(id);
const pairing = $('pairing');
const filterPairing = $('filterPairing');

function setStatus(message, error = false) { $('connectionStatus').textContent = message; $('connectionStatus').style.background = error ? '#f8dddd' : ''; $('connectionStatus').style.color = error ? '#8d3e43' : ''; }
function saveLocalCopy() { localStorage.setItem(STORAGE_KEY, JSON.stringify(works)); localStorage.setItem(PAIRING_KEY, JSON.stringify(pairings)); }
function fillPairings() {
  const allPairings = [...new Set([...defaultPairings, ...pairings, ...works.map(w => w.pairing).filter(Boolean)])];
  pairing.innerHTML = allPairings.map(p => `<option>${escapeHtml(p)}</option>`).join('') + '<option value="__new__">＋ Add a new pairing...</option>';
  filterPairing.innerHTML = '<option value="all">All pairings</option>' + allPairings.map(p => `<option>${escapeHtml(p)}</option>`).join('');
}
function escapeHtml(value='') { return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function render() {
  const query = $('search').value.toLowerCase().trim(); const filter = filterPairing.value; const sort = $('sortWorks').value;
  let visible = works.filter(w => (filter === 'all' || w.pairing === filter) && Object.values(w).join(' ').toLowerCase().includes(query));
  visible.sort((a,b) => sort === 'title' ? a.title.localeCompare(b.title) : sort === 'oldest' ? a.created - b.created : b.created - a.created);
  $('entryCount').textContent = `${works.length} ${works.length === 1 ? 'work' : 'works'}`;
  $('worksGrid').innerHTML = visible.map(cardHtml).join(''); $('emptyState').style.display = visible.length ? 'none' : 'block';
}
function cardHtml(w) {
  const picture = w.picture ? `<img class="cover" src="${w.picture}" alt="Cover for ${escapeHtml(w.title)}">` : '<div class="cover placeholder">✦</div>';
  const tags = (w.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
  return `<article class="work-card">${picture}<div class="card-body"><span class="pairing-label">${escapeHtml(w.pairing)}</span><h3>${escapeHtml(w.title)}</h3><p class="author">by ${escapeHtml(w.author)}</p>${w.summary ? `<p class="card-text">${escapeHtml(w.summary)}</p>` : ''}<div class="tags">${tags}</div>${w.notes ? `<p class="card-text"><strong>My notes:</strong> ${escapeHtml(w.notes)}</p>` : ''}</div><div class="card-actions">${w.link ? `<a href="${escapeHtml(w.link)}" target="_blank" rel="noopener">Open link ↗</a>` : ''}<button onclick="editWork('${w.id}')">Edit</button><button class="delete" onclick="deleteWork('${w.id}')">Delete</button></div></article>`;
}
async function loadCloudWorks() {
  const { data, error } = await cloudClient.from(TABLE).select('*').order('created_at', { ascending: false });
  if (error) throw error;
  works = (data || []).map(row => ({ id:row.id, title:row.title, author:row.author, pairing:row.pairing, link:row.link || '', tags:row.tags || [], summary:row.summary || '', notes:row.notes || '', picture:row.picture || '', created:new Date(row.created_at).getTime() }));
  cloudReady = true; saveLocalCopy();
}
async function readPicture() { const file = $('picture').files[0]; return file ? new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsDataURL(file); }) : ''; }
function rowFromWork(w) { return { id:w.id, title:w.title, author:w.author, pairing:w.pairing, link:w.link, tags:w.tags, summary:w.summary, notes:w.notes, picture:w.picture }; }
$('workForm').addEventListener('submit', async e => { e.preventDefault(); let id = $('editId').value; const old = works.find(w => w.id === id); const newPairing = pairing.value === '__new__' ? prompt('Enter your new pairing:')?.trim() : pairing.value; if (!newPairing) return;
  if (!pairings.includes(newPairing)) pairings.push(newPairing); const picture = await readPicture(); const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`); const work = { id:id || makeId(), title:$('title').value.trim(), author:$('author').value.trim(), pairing:newPairing, link:$('link').value.trim(), tags:$('tags').value.split(',').map(x=>x.trim()).filter(Boolean), summary:$('summary').value.trim(), notes:$('notes').value.trim(), picture:picture || old?.picture || '', created:old?.created || Date.now() };
  try {
    if (cloudReady) { const result = id ? await cloudClient.from(TABLE).update(rowFromWork(work)).eq('id', id) : await cloudClient.from(TABLE).insert(rowFromWork(work)); if (result.error) throw result.error; }
    works = id ? works.map(w => w.id === id ? work : w) : [work, ...works]; saveLocalCopy(); resetForm(); fillPairings(); render(); setStatus('Connected: entries are shared and saved online.');
  } catch (error) { console.error(error); setStatus('Could not save online. Check the Supabase table and policies in README.md.', true); }
});
function resetForm() { $('workForm').reset(); $('editId').value=''; $('saveButton').textContent='Save work'; $('cancelButton').classList.add('hidden'); }
window.editWork = id => { const w=works.find(x=>x.id===id); if(!w)return; $('editId').value=w.id; $('title').value=w.title; $('author').value=w.author; pairing.value=w.pairing; $('link').value=w.link; $('tags').value=w.tags.join(', '); $('summary').value=w.summary; $('notes').value=w.notes; $('saveButton').textContent='Update work'; $('cancelButton').classList.remove('hidden'); window.scrollTo({top:0,behavior:'smooth'}); };
window.deleteWork = async id => { if(!confirm('Delete this work from the shared archive?')) return; try { if(cloudReady) { const { error } = await cloudClient.from(TABLE).delete().eq('id', id); if(error) throw error; } works=works.filter(w=>w.id!==id); saveLocalCopy(); render(); } catch(error) { console.error(error); setStatus('Could not delete online. Check your Supabase policies.', true); } };
$('cancelButton').addEventListener('click', resetForm); ['search','sortWorks','filterPairing'].forEach(id => $(id).addEventListener('input', render));
$('themeButton').addEventListener('click', () => { document.body.classList.toggle('dark'); $('themeButton').textContent = document.body.classList.contains('dark') ? '☀ Day mode' : '☾ Night mode'; });

(async function start() { fillPairings(); render(); try { await loadCloudWorks(); fillPairings(); render(); setStatus('Connected: entries are shared and saved online.'); } catch (error) { console.error(error); setStatus('Offline mode: create the Supabase table using README.md to enable shared online storage.', true); } })();
