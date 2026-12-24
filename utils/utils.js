import { baseUrl } from './shared.js';

const setToLocalStorage = function (key, value) {
  localStorage.setItem(key, JSON.stringify(value));
};

const getFromLocalStorage = function (key) {
  return JSON.parse(localStorage.getItem(key));
};

const addParamToUrl = function (param, value) {
  const url = new URL(location.href);
  url.searchParams.set(param, value);

  location.href = url.toString();
};

const getUrlParam = function (param) {
  const urlSearchParam = new URLSearchParams(location.search);
  return urlSearchParam.get(param);
};

const deleteUrlParam = function (param) {
  const url = new URL(location.href);
  url.searchParams.delete(param);

  location.href = url.toString();
};

const calculateRelativeTime = function (postCreatedAt) {
  const present = new Date();
  const postCreatedTime = new Date(postCreatedAt);

  const calcDifferenceTime = present - postCreatedTime;
  let second = Math.floor(calcDifferenceTime / 1000);
  let minutes = Math.floor(calcDifferenceTime / 60000);
  let hours = Math.floor(calcDifferenceTime / 3600000);
  let days = Math.floor(hours / 24);

  if (second < 60) {
    return `لحظاتی پیش`;
  } else if (minutes <= 60) {
    return `${minutes} دقیقه پیش`;
  } else if (hours < 24) {
    return `${hours} ساعت گذشته`;
  } else if (hours > 24) {
    return `${days} روز گذشته`;
  }
};

const showModal = function (id, className) {
  const element = document.querySelector(`#${id}`);
  element.classList.add(className);
};
const hideModal = function (id, className) {
  const element = document.querySelector(`#${id}`);
  element.classList.remove(className);
};

const showSwal = function (title, icon, buttons, callback) {
  swal({
    title,
    icon,
    buttons,
  }).then(result => {
    callback(result);
  });
};

const getToken = function () {
  const token = getFromLocalStorage('token');

  return token;
};

const isLogin = async function () {
  const token = getToken();

  if (!token) return;

  const res = await fetch(`${baseUrl}/v1/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.ok;
};

const paginationHandle = function (
  href,
  paginationContainer,
  currentPage,
  allItems,
  itemsPerPage
) {
  paginationContainer.innerHTML = '';
  const paginationCount = Math.ceil(allItems / itemsPerPage);

  Array(paginationCount)
    .fill(0)
    .forEach((page, index) => {
      paginationContainer.insertAdjacentHTML(
        'beforeend',
        `
        <li ${index + 1 === +currentPage ? 'class="active" ' : ''}>
          <a href="${href}?page=${index + 1}">${index + 1}</a>
        </li>
        `
      );
    });
};

const logout = function () {
  showSwal('آیا از خروج اطمینان دارید؟', 'warning', ['خیر', 'بله'], result => {
    if (result) {
      localStorage.removeItem('token');
      showSwal('با موفقیت خارج شدید', 'success', 'رفتن به صفحه اصلی', () => {
        location.href = '/index.html';
      });
    }
  });
};

const loadPage = function (initialize) {
  window.addEventListener('load', async function () {
    const loader = document.querySelector('#loading-container');

    try {
      await initialize.call(this);
    } catch (error) {
      console.error('Page loading failed:', error);
      const message = document.createElement('p');
      message.setAttribute('role', 'alert');
      message.className = 'page-load-error';
      message.textContent = 'بارگذاری صفحه انجام نشد. صفحه را دوباره بارگذاری کنید.';
      document.querySelector('main').prepend(message);
    } finally {
      loader.style.display = 'none';
    }
  });
};

export {
  loadPage,
  setToLocalStorage,
  getFromLocalStorage,
  addParamToUrl,
  getUrlParam,
  calculateRelativeTime,
  deleteUrlParam,
  showModal,
  hideModal,
  isLogin,
  showSwal,
  getToken,
  paginationHandle,
  logout,
};
