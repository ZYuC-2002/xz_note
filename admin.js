const form = document.getElementById('postForm');
const submitBtn = document.getElementById('submitBtn');
const statusMsg = document.getElementById('statusMsg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const token = document.getElementById('token').value;
  const title = document.getElementById('title').value;
  const content = document.getElementById('content').value;

  submitBtn.disabled = true;
  submitBtn.textContent = '儲存中...';
  statusMsg.textContent = '';
  statusMsg.className = 'status-msg';

  try {
    // 使用 text/plain 可以避開 Apps Script 的 CORS preflight 檢查錯誤
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token, title, content })
    });

    const result = await res.json();

    if (result.status === 'success') {
      statusMsg.textContent = result.message;
      statusMsg.classList.add('success');
      document.getElementById('title').value = '';
      document.getElementById('content').value = '';
    } else {
      statusMsg.textContent = result.message;
      statusMsg.classList.add('error');
    }
  } catch (err) {
    statusMsg.textContent = '送出失敗，請檢查網路或 API 網址。';
    statusMsg.classList.add('error');
    console.error(err);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '送出並儲存';
  }
});