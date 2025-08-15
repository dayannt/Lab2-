const API_URL = 'http://localhost:3004/posts';
const PLACEHOLDER = 'https://via.placeholder.com/600x400?text=No+Image';

const postForm = document.getElementById('postForm');
const postsList = document.getElementById('postsList');
const imageInput = document.getElementById('imageUrl');
const titleInput = document.getElementById('title');
const descInput = document.getElementById('description');

fetchPosts();
async function fetchPosts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Error al obtener posts');
    const posts = await res.json();
    renderPosts(posts);
  } catch (error) {
    postsList.innerHTML = `<p class="muted">No se pudo cargar la lista de posts.</p>`;
    console.error(error);
  }
}

function renderPosts(posts) {
  postsList.innerHTML = '';

  if (posts.length === 0) {
    postsList.innerHTML = '<p>No hay posts aún. Crea uno!</p>';
    return;
  }

  posts.slice().reverse().forEach(post => {
    postsList.insertAdjacentHTML('beforeend', `
      <div class="card post">
        <img src="${escapeHtml(post.imageUrl || PLACEHOLDER)}" 
             alt="${escapeHtml(post.title || 'post')}" 
             onerror="this.src='${PLACEHOLDER}'" />
        <div class="post-content">
          <h3>${escapeHtml(post.title || '')}</h3>
          <p>${escapeHtml(post.description || '')}</p>
        </div>
        <button class="delete-btn" data-id="${post.id}">Eliminar</button>
      </div>
    `);
  });

  document.querySelectorAll('.delete-btn').forEach(btn =>
    btn.addEventListener('click', () => deletePost(btn.dataset.id))
  );
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  })[char]);
}

//crear post
postForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const imageUrl = imageInput.value.trim();
  const title = titleInput.value.trim();
  const description = descInput.value.trim();

  if (!title || !description) {
    alert('El título y la descripción son obligatorios.');
    return;
  }

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl, title, description }),
    });

    if (!res.ok) throw new Error('Error al guardar post');

    postForm.reset();
    fetchPosts();
  } catch (error) {
    alert('No se pudo guardar el post.');
    console.error(error);
  }
});

//eliminar post
async function deletePost(id) {
  if (!confirm('¿Eliminar este post?')) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar post');
    fetchPosts();
  } catch (error) {
    alert('No se pudo eliminar el post.');
    console.error(error);
  }
}
