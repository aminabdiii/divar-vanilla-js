import { baseUrl } from '../../../utils/shared.js';
import {
  calculateRelativeTime,
  getToken,
  showSwal,
} from '../../../utils/utils.js';

window.addEventListener('load', function () {
  const postsContainer = document.querySelector('#posts-container');
  const empty = document.querySelector('.empty');
  const token = getToken();

  const getAndShowAllNotes = async function () {
    postsContainer.innerHTML = '';
    const res = await fetch(`${baseUrl}/v1/user/notes`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const response = await res.json();
    response.data;
    const getPostsWithNote = response.data.posts;

    getPostsWithNote;
    if (!getPostsWithNote.length) {
      empty.style.display = 'flex';
    }

    getPostsWithNote.forEach(post => {
      const date = calculateRelativeTime(post.note.createdAt);
      postsContainer.insertAdjacentHTML(
        'beforeend',
        `
          <div class="post">
            <div>
              ${
                post.pics.length
                  ? `<img src="${baseUrl}/${post.pics[0].path}" />`
                  : `<img src="/public/images/main/noPicture.PNG" />`
              }
            </div>
            <a class="title" href="/pages/post.html?id=${post._id}">${
          post.title
        }</a>
            <p>${date} در ${post.neighborhood.name}</p>
            <p>${post.note.content}</p>
            <i class="bi bi-trash" onclick=noteRemover('${post.note._id}')></i>
          </div>

        `
      );
    });
  };

  window.noteRemover = function (noteID) {
    showSwal(
      'آیا از حذف یادداشت خود اطمینان دارید؟',
      'warning',
      ['خیر', 'بله'],
      async result => {
        if (result) {
          const res = await fetch(`${baseUrl}/v1/note/${noteID}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (res.status === 200) {
            showSwal('یادداشت شما با موفقیت حذف شد', 'success', 'اوکی', () => {
              getAndShowAllNotes();
            });
          }
        }
      }
    );
  };

  getAndShowAllNotes();
});
