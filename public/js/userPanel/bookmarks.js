import {
  addParamToUrl,
  calculateRelativeTime,
  getToken,
  getUrlParam,
  paginationHandle,
  showSwal,
} from '../../../utils/utils.js';
import { baseUrl } from './../../../utils/shared.js';

window.addEventListener('load', async function () {
  const token = getToken();

  const postsContainer = document.querySelector('#posts-container');
  const empty = document.querySelector('.empty');
  const paginationContainer = document.querySelector('#pagination-container');

  let page = getUrlParam('page') ? getUrlParam('page') : 1;

  const getAndShowAllBookmarks = async function () {
    const res = await fetch(
      `${baseUrl}/v1/user/bookmarks?page=${page}&limit=4`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const response = await res.json();

    console.log(response.data);
    const posts = response.data.posts;

    paginationHandle(
      '/pages/userPanel/bookmarks.html',
      paginationContainer,
      page,
      response.data.pagination.totalPosts,
      4
    );

    console.log(location.href);

    postsContainer.innerHTML = '';

    if (!posts.length) {
      empty.style.display = 'flex';
      return;
    }

    posts.forEach(post => {
      post;
      let relativeTime = calculateRelativeTime(post.createdAt);
      post;
      postsContainer.insertAdjacentHTML(
        'beforeend',

        `
          <div class="post">
            <div>
              <a class="title" href="/pages/post.html?id=${post._id}">${
          post.title
        }</a>
              <div>
                <p>${post.price.toLocaleString()} تومان</p>
                <p>${relativeTime} در ${post.neighborhood.name}</p>
              </div>
            </div>
            <a href="/pages/post.html?id=${post._id}">
            ${
              post.pics.length
                ? `<img src="${baseUrl}/${post.pics[0].path}" />`
                : '<img src="/public/images/main/noPicture.PNG" />'
            }
            </a>
            <div>
              <button onclick="shareHandler('${post.title}' , '${post._id}')">
                اشتراک گذاری
                <i class="bi bi-share"></i>
              </button>
              <button onclick="removeBookmark('${post._id}')">
                حذف
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>

        `
      );
    });

    return response.data.posts;
  };

  getAndShowAllBookmarks();

  window.removeBookmark = function (postID) {
    showSwal(
      'آیا از حذف نشان خود اطمینان دارید؟',
      'warning',
      ['خیر', 'بله'],
      async result => {
        if (result) {
          const res = await fetch(`${baseUrl}/v1/bookmark/${postID}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (res.status === 200) {
            showSwal(
              'از حالت نشان خارج شد',
              'success',
              'خیلی هم عالی',
              async () => {
                getAndShowAllBookmarks();
              }
            );
          }
        }
      }
    );
  };

  window.shareHandler = function (postTitle, postID) {
    postTitle;
    navigator.share({
      title: postTitle,
      url: `/pages/post.html?id=${postID}`,
    });
  };
});
