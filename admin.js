const form = document.getElementById('postForm');
const submitBtn = document.getElementById('submitBtn');
const statusMsg = document.getElementById('statusMsg');
const adminList = document.getElementById('adminList');

let editingRow = null; // 記錄目前正在編輯哪一列，null 代表新增模式

// 讀取現有紀錄並顯示「編輯 / 刪除」按鈕
async function loadAdminList() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (data.status !== 'success' || !data.items.length) {
      adminList.innerHTML = '<p class="loading">目前還沒有任何紀錄。</p>';
      return;
    }

    adminList.innerHTML = '';
    data.items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'card';

      card.innerHTML = `
        <div class="card-title">${escapeHtml(item.title || '（無標題）')}</div>
        <div class="card-time">${escapeHtml(item.timestamp)}</div>
        <div class="card-content">${escapeHtml(item.content)}</div>
        <div style="margin-top: 12px; display: flex; gap: 8px;">
          <button type="button" class="edit-btn">編輯</button>
          <button type="button" class="delete-btn" style="background-color: #e74c3c;">刪除</button>
        </div>
      `;

      // 按下編輯：把該筆內容填回上方表單
      card.querySelector('.edit-btn').addEventListener('click', () => {
        editingRow = item.row;
        document.getElementById('title').value = item.title;
        document.getElementById('content').value = item.content;
        submitBtn.textContent = '儲存修改';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      // 按下刪除
      card.querySelector('.delete-btn').addEventListener('click', async () => {
        const token = document.getElementById('token').value;
        if (!token) {
          alert('請先在上方輸入管理密碼！');
          return;
        }
        if (!confirm('確定要刪除這筆紀錄嗎？')) return;

        await sendRequest({ action: 'delete', token, row: item.row });
      });

      adminList.appendChild(card);
    });
  } catch (err) {
    adminList.innerHTML = '<p class="status-msg error">載入列表失敗。</p>';
  }
}

// 統一送出請求的函式
async function sendRequest(payload) {
  submitBtn.disabled = true;
  statusMsg.textContent = '處理中...';
  statusMsg.className = 'status-msg';

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const result = await res.json();

    if (result.status === 'success') {
      statusMsg.textContent = result.message;
      statusMsg.classList.add('success');
      editingRow = null;
      document.getElementById('title').value = '';
      document.getElementById('content').value = '';
      submitBtn.textContent = '送出並儲存';
      loadAdminList(); // 重新整理列表
    } else {
      statusMsg.textContent = result.message;
      statusMsg.classList.add('error');
    }
  } catch (err) {
    statusMsg.textContent = '操作失敗，請檢查網路或 API 網址。';
    statusMsg.classList.add('error');
  } finally {
    submitBtn.disabled = false;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const token = document.getElementById('token').value;
  const title = document.getElementById('title').value;
  const content = document.getElementById('content').value;

  const payload = editingRow
    ? { action: 'update', token, row: editingRow, title, content }
    : { action: 'create', token, title, content };

  await sendRequest(payload);
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

loadAdminList();