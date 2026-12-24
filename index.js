async function loadData() {
  const listEl = document.getElementById('list');

  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (data.status !== 'success' || !data.items.length) {
      listEl.innerHTML = '<p class="loading">目前還沒有任何內容。</p>';
      return;
    }

    listEl.innerHTML = '';
    data.items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'card';
      renderCardView(card, item);
      listEl.appendChild(card);
    });
  } catch (err) {
    listEl.innerHTML = '<p class="status-msg error">讀取資料失敗，請稍後再試。</p>';
    console.error(err);
  }
}

// 一般瀏覽模式（含右上角鉛筆按鈕）
// 一般瀏覽模式（含預覽截斷 + 點擊跳出 Modal + 右上角鉛筆按鈕）
function renderCardView(card, item) {
  card.innerHTML = '';
  card.classList.add('clickable');

  const header = document.createElement('div');
  header.className = 'card-header';

  const title = document.createElement('div');
  title.className = 'card-title';
  title.textContent = item.title || '（無標題）';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'icon-btn';
  editBtn.title = '編輯紀錄';
  editBtn.textContent = '✏️';
  editBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // 阻止冒泡，避免點鉛筆時同時打開 Modal
    card.classList.remove('clickable');
    card.onclick = null;
    renderCardEdit(card, item);
  });

  header.appendChild(title);
  header.appendChild(editBtn);

  const time = document.createElement('div');
  time.className = 'card-time';
  time.textContent = item.timestamp;

  const content = document.createElement('div');
  content.className = 'card-content clamped';
  content.textContent = item.content;

  const hint = document.createElement('div');
  hint.className = 'card-toggle-hint';
  hint.textContent = '點擊閱讀全文 →';

  card.onclick = () => openModal(item);

  card.appendChild(header);
  card.appendChild(time);
  card.appendChild(content);
  card.appendChild(hint);
}

// 編輯模式（點擊鉛筆後切換）
function renderCardEdit(card, item) {
  card.innerHTML = '';

  const form = document.createElement('form');
  form.className = 'inline-edit-form';

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.value = item.title || '';
  titleInput.placeholder = '標題';

  const contentInput = document.createElement('textarea');
  contentInput.value = item.content || '';
  contentInput.placeholder = '內容';
  contentInput.required = true;

  const tokenInput = document.createElement('input');
  tokenInput.type = 'password';
  tokenInput.placeholder = '請輸入管理密碼才能儲存修改';
  tokenInput.required = true;
  // 如果這次開著網頁有輸入過密碼，自動幫你帶入，不用重打
  tokenInput.value = sessionStorage.getItem('admin_token') || '';

  const actions = document.createElement('div');
  actions.className = 'edit-actions';

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.textContent = '儲存修改';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'btn-cancel';
  cancelBtn.textContent = '取消';
  cancelBtn.addEventListener('click', () => renderCardView(card, item));

  const msg = document.createElement('span');
  msg.className = 'status-msg';

  actions.appendChild(saveBtn);
  actions.appendChild(cancelBtn);
  actions.appendChild(msg);

  form.appendChild(titleInput);
  form.appendChild(contentInput);
  form.appendChild(tokenInput);
  form.appendChild(actions);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = tokenInput.value;
    const newTitle = titleInput.value;
    const newContent = contentInput.value;

    saveBtn.disabled = true;
    saveBtn.textContent = '儲存中...';
    msg.textContent = '';
    msg.className = 'status-msg';

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'update',
          token,
          row: item.row,
          title: newTitle,
          content: newContent
        })
      });

      const result = await res.json();

      if (result.status === 'success') {
        // 密碼驗證成功，暫存於本次分頁（關閉分頁即清除，不影響安全性）
        sessionStorage.setItem('admin_token', token);
        item.title = newTitle;
        item.content = newContent;
        renderCardView(card, item);
      } else {
        msg.textContent = result.message;
        msg.classList.add('error');
      }
    } catch (err) {
      msg.textContent = '連線失敗，請稍後再試。';
      msg.classList.add('error');
      console.error(err);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = '儲存修改';
    }
  });

  card.appendChild(form);
}

// 開啟置中毛玻璃閱讀視窗（Modal）
function openModal(item) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const dialog = document.createElement('div');
  dialog.className = 'modal-dialog';

  const header = document.createElement('div');
  header.className = 'modal-header';

  const title = document.createElement('h2');
  title.className = 'modal-title';
  title.textContent = item.title || '（無標題）';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'modal-close-btn';
  closeBtn.title = '關閉';
  closeBtn.textContent = '×';

  header.appendChild(title);
  header.appendChild(closeBtn);

  const time = document.createElement('div');
  time.className = 'modal-time';
  time.textContent = item.timestamp;

  const body = document.createElement('div');
  body.className = 'modal-body';
  body.textContent = item.content;

  dialog.appendChild(header);
  dialog.appendChild(time);
  dialog.appendChild(body);
  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  // 鎖住背景捲動
  document.body.style.overflow = 'hidden';

  function closeModal() {
    overlay.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') closeModal();
  }

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    // 點擊視窗外的毛玻璃背景才會關閉
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', onKeyDown);
}

loadData();