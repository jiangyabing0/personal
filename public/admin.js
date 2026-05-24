async function fetchMessages(){
  const res = await fetch('/api/messages');
  if(!res.ok) throw new Error('无法获取留言');
  return res.json();
}

async function deleteMessage(id){
  const res = await fetch('/api/messages/' + id, { method: 'DELETE' });
  if(!res.ok){
    const err = await res.json().catch(()=>({error:'删除失败'}));
    throw new Error(err.error || '删除失败');
  }
  return res.json();
}

function renderList(items){
  const list = document.getElementById('list');
  if(!items || items.length===0){
    list.innerHTML = '<p>暂无留言</p>';
    return;
  }

  list.innerHTML = items.map(it=>`
    <div class="card" data-id="${it.id}">
      <div class="meta">${it.email} · ${new Date(it.created_at).toLocaleString()}</div>
      <div class="content">${escapeHtml(it.message)}</div>
      <div class="actions" style="margin-top:8px">
        <button data-id="${it.id}" class="del">删除</button>
      </div>
    </div>
  `).join('');
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});
}

async function load(){
  try{
    const items = await fetchMessages();
    renderList(items);
  }catch(e){
    document.getElementById('list').innerHTML = '<p>加载失败：'+e.message+'</p>';
  }
}

document.addEventListener('click', async (e)=>{
  if(e.target.matches('.del')){
    const id = e.target.getAttribute('data-id');
    if(!confirm('确定删除此留言吗？')) return;
    try{
      await deleteMessage(id);
      await load();
      alert('已删除');
    }catch(err){
      alert('删除失败：' + err.message);
    }
  }
});

document.getElementById('refreshBtn').addEventListener('click', load);
document.getElementById('logoutBtn').addEventListener('click', ()=>{ alert('如需退出，请关闭浏览器标签或清除本地凭证。'); });

load();
