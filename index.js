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

      const title = document.createElement('div');
      title.className = 'card-title';
      title.textContent = item.title || '（無標題）';

      const time = document.createElement('div');
      time.className = 'card-time';
      time.textContent = item.timestamp;

      const content = document.createElement('div');
      content.className = 'card-content';
      content.textContent = item.content;

      card.appendChild(title);
      card.appendChild(time);
      card.appendChild(content);
      listEl.appendChild(card);
    });
  } catch (err) {
    listEl.innerHTML = '<p class="status-msg error">讀取資料失敗，請稍後再試。</p>';
    console.error(err);
  }
}

loadData();