const contactForm = document.getElementById('contactForm');
const messageList = document.getElementById('messageList');
const statusBox = document.getElementById('statusBox');
const navLinks = document.querySelectorAll('.nav-link');
const sections = Array.from(document.querySelectorAll('section[id]'));

function setActiveLink() {
  const y = window.scrollY + window.innerHeight / 4;
  let current = sections[0];
  for (const sec of sections) {
    if (sec.offsetTop <= y) current = sec;
  }
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === '#'+current.id);
  });
}

function showStatus(message, type = 'info') {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`;
  statusBox.style.display = 'block';
  setTimeout(() => {
    statusBox.style.display = 'none';
  }, 4000);
}

async function loadMessages() {
  try {
    const response = await fetch('/api/messages');
    if (!response.ok) throw new Error('无法获取留言');
    const messages = await response.json();

    if (!Array.isArray(messages)) return;

    messageList.innerHTML = messages.map((item) => `
      <article class="card">
        <h3>${item.name}</h3>
        <p>${item.message}</p>
        <small>${new Date(item.created_at).toLocaleString()}</small>
      </article>
    `).join('');
  } catch (error) {
    messageList.innerHTML = '<p class="lead">留言加载失败，请稍后重试。</p>';
    console.error(error);
  }
}

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const payload = {
    name: formData.get('name').trim(),
    email: formData.get('email').trim(),
    message: formData.get('message').trim(),
  };

  if (!payload.name || !payload.email || !payload.message) {
    showStatus('请填写姓名、邮箱和留言内容。', 'error');
    return;
  }

  try {
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '提交失败');
    }

    showStatus('留言提交成功！感谢你的反馈。', 'success');
    contactForm.reset();
    await loadMessages();
  } catch (error) {
    showStatus(error.message || '提交失败，请重试。', 'error');
    console.error(error);
  }
});

window.addEventListener('scroll', setActiveLink);
window.addEventListener('resize', setActiveLink);
setActiveLink();
loadMessages();
