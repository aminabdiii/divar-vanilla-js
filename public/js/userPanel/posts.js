import { baseUrl } from '../../../utils/shared.js';
import { calculateRelativeTime, getToken } from '../../../utils/utils.js';

window.addEventListener('load', async function () {
  const postsContainer = document.querySelector('#posts-container');
  const empty = document.querySelector('.empty');

  const token = getToken();

  const res = await fetch(`${baseUrl}/v1/user/posts`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const response = await res.json();
  const posts = response.data.posts;

  if (!posts.length) {
    empty.style.display = 'flex';
    return;
  }

  posts.forEach(post => {
    const date = calculateRelativeTime(post.createdAt);
    postsContainer.insertAdjacentHTML(
      'beforeend',
      `
      <a class="post" href="${
        post.status === 'published'
          ? `/pages/post.html?id=${post._id}`
          : `/pages/userPanel/posts/preview.html?id=${post._id}`
      }">
          <div class="post-info">
              ${
                post.pics.length
                  ? `<img src="${baseUrl}/${post.pics[0].path}" />`
                  : `<img src="/public/images/main/noPicture.PNG" />`
              }
              <div>
                  <p class="title">${post.title}</p>
                  <p class="price">${post.price.toLocaleString()} تومان</p>
                  <p class="location">${date} در ${post.city.name}, ${
        post.neighborhood.name
      }</p>
              </div>
          </div>
          <div class="post-status">
              <div>
                  <p>وضعیت آگهی:</p>
                  ${
                    post.status === 'published'
                      ? '<p class="publish">منتشر شده</p>'
                      : ''
                  }
                  ${
                    post.status === 'rejected'
                      ? '<p class="reject">رد شده</p>'
                      : ''
                  }
                  ${
                    post.status === 'pending'
                      ? '<p class="pending">در صف انتشار</p>'
                      : ''
                  }
              </div>
              <button class="controll-btn">مدیریت آگهی</button>
          </div>
      </a>

      `
    );
  });
});
