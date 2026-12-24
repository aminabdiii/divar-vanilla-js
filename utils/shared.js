import {
  getFromLocalStorage,
  getUrlParam,
  setToLocalStorage,
  getToken,
  showModal,
} from './utils.js';

const baseUrl = 'https://divarapi.liara.run';

const getAllCities = async function () {
  const res = await fetch(`${baseUrl}/v1/location`);
  const cities = await res.json();

  return cities;
};

const getAndShowAllSocials = async function () {
  const footerSocialsContainer = document.querySelector(
    'ul#footer__social-media'
  );

  const res = await fetch(`${baseUrl}/v1/social`);
  const socialsResponse = await res.json();

  socialsResponse.data.socials.forEach(social => {
    footerSocialsContainer?.insertAdjacentHTML(
      'beforeend',
      `
         <a class="social_items-link" href="#">
            <img class="social_items" src="${baseUrl}/${social.icon.path}" alt="${social.name}" />
         </a>
         `
    );
  });
};

const getPosts = async function (citiesId) {
  const categoryID = getUrlParam('categoryID');
  const searchValue = getUrlParam('value');
  let url = `${baseUrl}/v1/post/?city=${citiesId}&limit=20`;

  if (categoryID) url += `&categoryId=${categoryID}`;

  if (searchValue) url += `&search="${searchValue}"`;

  const res = await fetch(url);
  const response = await res.json();

  return response.data.posts;
};

const getAllCategories = async function () {
  const res = await fetch(`${baseUrl}/v1/category`);
  const response = await res.json();

  return response.data.categories;
};

const getAllSubCategories = async function () {
  const res = await fetch(`${baseUrl}/v1/category/sub`);
  const subCategories = await res.json();

  return subCategories.data.categories;
};

const getAndShowCitiesInfo = function () {
  let cities = getFromLocalStorage('cities');

  const headerCityTitle = document.querySelector('#header-city-title');
  if (!cities) {
    setToLocalStorage('cities', [{ name: 'تهران', id: '301' }]);
  }
  cities = getFromLocalStorage('cities');
  if (headerCityTitle) {
    if (cities.length === 1) {
      headerCityTitle.innerHTML = cities[0].name;
    } else if (cities.length > 1) {
      headerCityTitle.innerHTML = `${cities.length} شهر`;
    }
  }
};

const getPostDetails = async function () {
  const postID = getUrlParam('id');
  const token = getToken();

  const res = await fetch(`${baseUrl}/v1/post/${postID}`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
  });
  const response = await res.json();

  return response.data.post;
};

const getMe = async function () {
  const token = getToken();
  if (!token) return;

  const res = await fetch(`${baseUrl}/v1/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const response = await res.json();

  return response.data.user;
};

const showDropDownItems = async function () {
  const userInfos = await getMe();
  const headerDropdownMenu = document.querySelector('.header_dropdown_menu');
  if (headerDropdownMenu) headerDropdownMenu.innerHTML = '';
  if (userInfos) {
    headerDropdownMenu?.insertAdjacentHTML(
      'beforeend',
      `
         <li class="header__left-dropdown-item header_dropdown-item_account">
            <a
              href="${
                userInfos.role === 'ADMIN'
                  ? '/pages/adminPanel/dashboard.html'
                  : '/pages/userPanel/posts.html'
              }"
              class="header__left-dropdown-link login_dropdown_link"
            >
              <i class="header__left-dropdown-icon bi bi-box-arrow-in-left"></i>
              <div>
                <span>کاربر دیوار </span>
                <p>تلفن ${userInfos.phone}</p>
              </div>
            </a>
          </li>
          <li class="header__left-dropdown-item">
            <a class="header__left-dropdown-link" href="/pages/userPanel/verify.html">
              <i class="header__left-dropdown-icon bi bi-bookmark"></i>
              تایید هویت
            </a>
          </li>
          <li class="header__left-dropdown-item">
            <a class="header__left-dropdown-link" href="/pages/userPanel/bookmarks.html">
              <i class="header__left-dropdown-icon bi bi-bookmark"></i>
              نشان ها
            </a>
          </li>
          <li class="header__left-dropdown-item">
            <a class="header__left-dropdown-link" href="/pages/userPanel/notes.html">
              <i class="header__left-dropdown-icon bi bi-journal"></i>
              یادداشت ها
            </a>
          </li>
          <li class="header__left-dropdown-item logout-link" id="login_btn">
            <p class="header__left-dropdown-link" href="#">
              <i class="header__left-dropdown-icon bi bi-shop"></i>
              خروج
            </p>
          </li>
      `
    );
  } else {
    headerDropdownMenu?.insertAdjacentHTML(
      'beforeend',
      `
          <li class="header__left-dropdown-item">
            <span id="login-btn" class="header__left-dropdown-link login_dropdown_link">
              <i class="header__left-dropdown-icon bi bi-box-arrow-in-left"></i>
              ورود
            </span>
          </li>
          <li class="header__left-dropdown-item">
            <div class="header__left-dropdown-link" href="#">
              <i class="header__left-dropdown-icon bi bi-bookmark"></i>
              نشان ها
            </div>
          </li>
          <li class="header__left-dropdown-item">
            <div class="header__left-dropdown-link" href="#">
              <i class="header__left-dropdown-icon bi bi-journal"></i>
              یادداشت ها
            </div>
          </li>
          <li class="header__left-dropdown-item">
            <div class="header__left-dropdown-link" href="#">
              <i class="header__left-dropdown-icon bi bi-clock-history"></i>
              بازدید های اخیر
            </div>
          </li>
        `
    );
    headerDropdownMenu?.addEventListener('click', function () {
      showModal('login-modal', 'login-modal--active');
    });
  }
};

const getAllSupportArticleAndCategory = async function () {
  const res = await fetch(`${baseUrl}/v1/support/category-articles`);
  const response = await res.json();

  return response.data.categories;
};

const getSupportArticleDetails = async function (id) {
  const res = await fetch(`${baseUrl}/v1/support/articles/${id}`);
  const response = await res.json();

  return response.data.article;
};

const getSameArticles = async function (categoryId) {
  const res = await fetch(
    `${baseUrl}/v1/support/categories/${categoryId}/articles`
  );
  const response = await res.json();

  return response.data;
};

export {
  baseUrl,
  getAllCities,
  getAndShowAllSocials,
  getPosts,
  getAllCategories,
  getAllSubCategories,
  getAndShowCitiesInfo,
  getPostDetails,
  showDropDownItems,
  getAllSupportArticleAndCategory,
  getSupportArticleDetails,
  getSameArticles,
  getMe,
};
