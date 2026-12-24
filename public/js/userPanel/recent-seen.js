import { baseUrl } from '../../../utils/shared.js';
import {
  calculateRelativeTime,
  getFromLocalStorage,
  getToken,
  setToLocalStorage,
  showSwal,
} from '../../../utils/utils.js';

window.addEventListener('load', async function () {
  const postsContainer = document.querySelector('#posts-container');
  const emptyContainer = document.querySelector('.empty');

  const token = getToken();
  let recentIds = getFromLocalStorage('recentSeen');

  let posts = [];

  for (let postId of recentIds) {
    const res = await fetch(`${baseUrl}/v1/post/${postId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const response = await res.json();
    posts.push(response.data.post);
  }
  if (!posts.length) {
    emptyContainer.style.display = 'flex';
    return;
  }

  const postGenerator = function (posts) {
    postsContainer.innerHTML = '';

    if (!posts.length) {
      emptyContainer.style.display = 'flex';
      return;
    }

    posts.forEach(post => {
      const date = calculateRelativeTime(post.createdAt);
      postsContainer.insertAdjacentHTML(
        'beforeend',
        `
      <div class="post">
        <div>
          ${
            post.pics.length
              ? `<img src="${baseUrl}/${post.pics[0].path}" />`
              : '<img src="/public/images/main/noPicture.png" />'
          }
          <div>
            <a class="title" href="/pages/post.html?id=${post._id}">
              ${post.title}
            </a>
            <p>
              ${date} در ${post.city.name} ,
              ${post.neighborhood.id ? post.neighborhood.name : ''}
            </p>
          </div>
        </div>
        <i class="bi bi-share"
        onclick="sharePost('${post.title}' , '/pages/post.html?id=${
          post._id
        }')">
        </i>

        <i class="bi bi-trash" onclick="removePost('${post._id}')"></i>
      </div>
      `
      );
    });
  };
  postGenerator(posts);

  window.sharePost = function (postTitle, postUrl) {
    navigator.share({ title: postTitle, url: postUrl });
  };
  window.removePost = function (postId) {
    showSwal(
      'از حذف این مورد اطمینان دارید؟',
      'warning',
      ['خیر', 'بله'],
      result => {
        if (result) {
          posts = posts.filter(post => post._id !== postId);
          recentIds = recentIds.filter(id => id !== postId);
          setToLocalStorage('recentSeen', recentIds);
          postGenerator(posts);

          showSwal('با موفقیت خذف شد', 'success', 'ایول', () => {});
        }
      }
    );
  };
});
