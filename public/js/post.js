import { baseUrl, getPostDetails } from '../../utils/shared.js';
import {
  calculateRelativeTime,
  getFromLocalStorage,
  getToken,
  isLogin,
  setToLocalStorage,
  showModal,
  showSwal,
} from '../../utils/utils.js';

window.addEventListener('load', async function () {
  let noteID = null;
  const loadingContainer = document.querySelector('#loading-container');
  const postTitle = document.querySelector('#post-title');
  const postLocation = document.querySelector('#post-location');
  const postDescription = document.querySelector('#post-description');
  const breadcrumb = document.querySelector('#breadcrumb');
  const shareIcon = document.querySelector('#share-icon');
  const postInfosList = document.querySelector('#post-infoes-list');
  const postPreview = document.querySelector('#post-preview');
  const mainSliderWrapper = document.querySelector('#main-slider-wrapper');
  const secondSliderWrapper = document.querySelector('#second-slider-wrapper');
  const noteTextarea = document.querySelector('#note-textarea');
  const postFeedbackIcons = document.querySelectorAll('.post_feedback_icon');
  const phoneInfoBtn = document.querySelector('#phone-info-btn');
  const noteTrashIcon = document.querySelector('#note-trash-icon');
  const bookmarkIconBtn = document.querySelector('#bookmark-icon-btn');
  const bookmarkIcon = bookmarkIconBtn.querySelector('i');

  const isUserLogin = await isLogin();

  const token = getToken();

  const post = await getPostDetails();

  const recentSeen = getFromLocalStorage('recentSeen');
  let postId = [];
  //

  //
  if (recentSeen?.length) {
    let isSeen = recentSeen.some(id => id === post._id);
    if (!isSeen) {
      postId.push(post._id);
      setToLocalStorage('recentSeen', [...recentSeen, ...postId]);
    }
  } else {
    postId.push(post._id);
    setToLocalStorage('recentSeen', [...postId]);
  }

  loadingContainer.style.display = 'none';

  postTitle.innerHTML = post.title;
  postLocation.innerHTML = `${calculateRelativeTime(post.createdAt)} در ${
    post.city.name
  } ${post.neighborhood.name ? ', ' + post.neighborhood.name : ''}`;

  postDescription.innerHTML = post.description;

  breadcrumb.insertAdjacentHTML(
    'beforeend',
    `
    <li class="main__breadcrumb-item">
      <a href="posts.html?categoryID=${post.breadcrumbs.category._id}" id="category-breadcrumb">${post.breadcrumbs.category.title}</a>
      <i class="main_breadcrumb-icon bi bi-chevron-left"></i>
    </li>

    <li class="main__breadcrumb-item">
      <a href="posts.html?categoryID=${post.breadcrumbs.subCategory._id}" id="category-breadcrumb">${post.breadcrumbs.subCategory.title}</a>
      <i class="main__breadcrumb-icon bi bi-chevron-left"></i>
    </li>

    <li class="main__breadcrumb-item">
      <a href="posts.html?categoryID=${post.breadcrumbs.subSubCategory._id}" id="category-breadcrumb">${post.breadcrumbs.subSubCategory.title}</a>
      <i class="main__breadcrumb-icon bi bi-chevron-left"></i>
    </li>

    <li class="main__breadcrumb-item">${post.title}</li>
    `
  );

  shareIcon.addEventListener('click', async function () {
    await navigator.share(location.href);
  });

  postInfosList.insertAdjacentHTML(
    'beforeend',
    `
      <li class="post__info-item">
        <span class="post_info-key">قیمت</span>
        <span class="post_info-value">${post.price.toLocaleString()} تومان</span>
      </li>
    `
  );

  post.dynamicFields.forEach(field => {
    let fieldData = null;
    if (field.data === true) {
      fieldData = 'دارد';
    } else if (field.data === false) {
      fieldData = 'ندارد';
    } else {
      fieldData = field.data;
    }
    postInfosList.insertAdjacentHTML(
      'beforeend',
      `
      <li class="post__info-item">
        <span class="post_info-key">${field.name}</span>
        <span class="post_info-value">${fieldData}</span>
      </li>
    `
    );
  });

  phoneInfoBtn.addEventListener('click', function () {
    showSwal(
      `شماره تماس: ${post.creator.phone}`,
      null,
      'تماس با فروشنده',
      () => {}
    );
  });

  const map = L.map('map');
  map.setView([post.map.x, post.map.y], 16);

  let icon = L.icon({
    iconUrl:
      'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB3aWR0aD0iMjciIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCAyNyA0OCI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9InBpbi1hIiB4MT0iNTAlIiB4Mj0iNTAlIiB5MT0iMCUiIHkyPSIxMDAlIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI0E2MjYyNiIgc3RvcC1vcGFjaXR5PSIuMzIiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjQTYyNjI2Ii8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogICAgPHBhdGggaWQ9InBpbi1jIiBkPSJNMTguNzk0MzMzMywxNC40NjA0IEMxOC43OTQzMzMzLDE3LjQwNTQ1OTkgMTYuNDA3NDQ5NiwxOS43OTM3MzMzIDEzLjQ2MDEwNDcsMTkuNzkzNzMzMyBDMTAuNTE0NTUwNCwxOS43OTM3MzMzIDguMTI3NjY2NjcsMTcuNDA1NDU5OSA4LjEyNzY2NjY3LDE0LjQ2MDQgQzguMTI3NjY2NjcsMTEuNTE1MzQwMSAxMC41MTQ1NTA0LDkuMTI3MDY2NjcgMTMuNDYwMTA0Nyw5LjEyNzA2NjY3IEMxNi40MDc0NDk2LDkuMTI3MDY2NjcgMTguNzk0MzMzMywxMS41MTUzNDAxIDE4Ljc5NDMzMzMsMTQuNDYwNCIvPgogICAgPGZpbHRlciBpZD0icGluLWIiIHdpZHRoPSIyMzEuMiUiIGhlaWdodD0iMjMxLjIlIiB4PSItNjUuNiUiIHk9Ii00Ni45JSIgZmlsdGVyVW5pdHM9Im9iamVjdEJvdW5kaW5nQm94Ij4KICAgICAgPGZlT2Zmc2V0IGR5PSIyIiBpbj0iU291cmNlQWxwaGEiIHJlc3VsdD0ic2hhZG93T2Zmc2V0T3V0ZXIxIi8+CiAgICAgIDxmZUdhdXNzaWFuQmx1ciBpbj0ic2hhZG93T2Zmc2V0T3V0ZXIxIiByZXN1bHQ9InNoYWRvd0JsdXJPdXRlcjEiIHN0ZERldmlhdGlvbj0iMiIvPgogICAgICA8ZmVDb2xvck1hdHJpeCBpbj0ic2hhZG93Qmx1ck91dGVyMSIgdmFsdWVzPSIwIDAgMCAwIDAgICAwIDAgMCAwIDAgICAwIDAgMCAwIDAgIDAgMCAwIDAuMjQgMCIvPgogICAgPC9maWx0ZXI+CiAgPC9kZWZzPgogIDxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCI+CiAgICA8cGF0aCBmaWxsPSJ1cmwoI3Bpbi1hKSIgZD0iTTEzLjA3MzcsMS4wMDUxIEM1LjgwMzIsMS4yMTUxIC0wLjEzOTgsNy40Njg2IDAuMDAyNywxNC43MzkxIEMwLjEwOTIsMjAuMTkwMSAzLjQ1NTcsMjQuODQ2MSA4LjE5NTcsMjYuODYzNiBDMTAuNDUzMiwyNy44MjUxIDExLjk3MTIsMjkuOTc0NiAxMS45NzEyLDMyLjQyODYgTDExLjk3MTIsMzkuNDExNTUxNCBDMTEuOTcxMiw0MC4yMzk1NTE0IDEyLjY0MTcsNDAuOTExNTUxNCAxMy40NzEyLDQwLjkxMTU1MTQgQzE0LjI5OTIsNDAuOTExNTUxNCAxNC45NzEyLDQwLjIzOTU1MTQgMTQuOTcxMiwzOS40MTE1NTE0IEwxNC45NzEyLDMyLjQyNTYgQzE0Ljk3MTIsMzAuMDEyMSAxNi40MTcyLDI3LjgzNDEgMTguNjQ0NywyNi45MDU2IEMyMy41MTY3LDI0Ljg3NzYgMjYuOTQxMiwyMC4wNzYxIDI2Ljk0MTIsMTQuNDcwNiBDMjYuOTQxMiw2Ljg5ODYgMjAuNjkzNywwLjc4NjEgMTMuMDczNywxLjAwNTEgWiIvPgogICAgPHBhdGggZmlsbD0iI0E2MjYyNiIgZmlsbC1ydWxlPSJub256ZXJvIiBkPSJNMTMuNDcwNiw0Ny44MTIgQzEyLjU1NTYsNDcuODEyIDExLjgxNDYsNDcuMDcxIDExLjgxNDYsNDYuMTU2IEMxMS44MTQ2LDQ1LjI0MSAxMi41NTU2LDQ0LjUgMTMuNDcwNiw0NC41IEMxNC4zODU2LDQ0LjUgMTUuMTI2Niw0NS4yNDEgMTUuMTI2Niw0Ni4xNTYgQzE1LjEyNjYsNDcuMDcxIDE0LjM4NTYsNDcuODEyIDEzLjQ3MDYsNDcuODEyIFoiLz4KICAgIDx1c2UgZmlsbD0iIzAwMCIgZmlsdGVyPSJ1cmwoI3Bpbi1iKSIgeGxpbms6aHJlZj0iI3Bpbi1jIi8+CiAgICA8dXNlIGZpbGw9IiNGRkYiIHhsaW5rOmhyZWY9IiNwaW4tYyIvPgogIDwvZz4KPC9zdmc+Cg==',
    iconSize: [45, 45],
  });

  L.marker([post.map.x, post.map.y], { icon }).addTo(map);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 20,
  }).addTo(map);

  postFeedbackIcons.forEach(icon => {
    icon.addEventListener('click', function (event) {
      postFeedbackIcons.forEach(icon => icon.classList.remove('active'));
      event.target.classList.add('active');
    });
  });

  if (!isUserLogin) {
    noteTextarea.addEventListener('focus', function () {
      showModal('login-modal', 'login-modal--active');
    });
  }
  //! <book Mark>
  if (post.bookmarked) {
    bookmarkIcon.classList.add('active-bookmark');
  } else {
    bookmarkIcon.classList.remove('active-bookmark');
  }

  bookmarkIconBtn.addEventListener('click', async function () {
    bookmarkIcon.classList.toggle('active-bookmark');

    if (bookmarkIcon.className.includes('active-bookmark')) {
      await fetch(`${baseUrl}/v1/bookmark/${post._id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
    } else {
      await fetch(`${baseUrl}/v1/bookmark/${post._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
    }
  });
  //! </book Mark>

  //! <Note>
  if (post.note) {
    noteTrashIcon.style.display = 'block';
    noteTextarea.value = post.note.content;
    noteID = post.note._id;
  }
  if (!post.note?.content) noteTrashIcon.style.display = 'none';

  noteTextarea.addEventListener('keyup', function (event) {
    if (!post.note.content) noteTrashIcon.style.display = 'none';

    if (!event.target.value.trim()) return;

    noteTrashIcon.style.display = 'block';

    if (event.target.value.length === 0) {
      noteTrashIcon.style.display = 'none';
    }
  });

  noteTrashIcon.addEventListener('click', function () {
    noteTextarea.value = '';
    noteTrashIcon.style.display = 'none';
  });

  noteTextarea.addEventListener('blur', async function (event) {
    if (post.note.content) {
      await fetch(`${baseUrl}/v1/note/${noteID}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: event.target.value }),
      });
    } else {
      if (!event.target.value.trim()) return;
      const res = await fetch(`${baseUrl}/v1/note/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId: post._id,
          content: event.target.value.trim(),
        }),
      });
      const response = await res.json();
      'create ->', response;
    }
  });

  //! </Note>

  //! <swiperSlide>
  const addPictureToSlider = function (container, picsArray) {
    picsArray.forEach(picture => {
      container.insertAdjacentHTML(
        'beforeend',
        `
        <div class="swiper-slide">
          <img src="${baseUrl}/${picture.path}" alt="">
        </div>
        `
      );
    });
    const mainSliderConfigs = new Swiper('.mySwiper', {
      spaceBetween: 10,
      rewind: true,
      slidesPerView: 4,
      freeMode: true,
      watchSlidesProgress: true,
    });

    const secondSliderConfigs = new Swiper('.mySwiper2', {
      spaceBetween: 10,
      rewind: true,
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      thumbs: {
        swiper: mainSliderConfigs,
      },
    });
  };

  if (post.pics) {
    addPictureToSlider(mainSliderWrapper, post.pics);
    addPictureToSlider(secondSliderWrapper, post.pics);
  } else {
    postPreview.style.display = 'none';
  }

  //! </swiperSlide>
});
