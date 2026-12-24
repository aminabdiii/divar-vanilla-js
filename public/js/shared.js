import {
  requestOtpAgain,
  submitPhoneNumber,
  verifyCode,
} from '../../utils/auth.js';
import {
  getAndShowAllSocials,
  getAndShowCitiesInfo,
  getAllCities,
  getAllCategories,
  showDropDownItems,
} from '../../utils/shared.js';
import {
  addParamToUrl,
  getUrlParam,
  showModal,
  hideModal,
  getFromLocalStorage,
  setToLocalStorage,
  deleteUrlParam,
  getToken,
  isLogin,
  logout,
} from '../../utils/utils.js';

window.addParamToUrl = addParamToUrl;

window.addEventListener('load', async function () {
  getAndShowCitiesInfo();
  getAndShowAllSocials();

  let allCities = null;
  const cities = getFromLocalStorage('cities');

  if (cities.length === 1) {
    document.title = `دیوار ${cities[0].name} - نیازمندی‌ های رایگان، آگهی‌های خرید، فروش نو و دست دوم و کارکرده، استخدام و خدمات`;
  } else if (cities.length > 1) {
    document.title = `دیوار ${cities.length} شهر - نیازمندی‌ های رایگان، آگهی‌های خرید، فروش نو و دست دوم و کارکرده، استخدام و خدمات`;
  }

  const globalSearchInput = document.querySelector('#global_search_input');
  const cityModalList = document.querySelector('#city_modal_list');
  const menu = document.querySelector('.dropdown-menu');

  menu?.addEventListener('click', function (event) {
    if (!event.target.closest('.logout-link')) return;
    logout();
  });

  // logoutLink.addEventListener('click', logout);

  globalSearchInput?.addEventListener('keyup', function (event) {
    if (event.key === 'Enter') {
      const inputValue = event.target.value.trim();
      event.preventDefault();
      addParamToUrl('value', inputValue);
    }
  });

  let mostSearches = ['bmw', 'گوشی', 'مودم', 'لباس', 'لپ تاپ'];
  const searchbarModalOverlay = document.querySelector(
    '.searchbar__modal-overlay'
  );
  const headerSearchbarDropdownList = document.querySelector(
    '.header__searchbar-dropdown-list'
  );

  globalSearchInput?.addEventListener('click', function () {
    showModal(
      'header__searchbar-dropdown',
      'header__searchbar-dropdown--active'
    );
  });
  searchbarModalOverlay?.addEventListener('click', function () {
    hideModal(
      'header__searchbar-dropdown',
      'header__searchbar-dropdown--active'
    );
  });

  mostSearches.forEach(search => {
    headerSearchbarDropdownList?.insertAdjacentHTML(
      'beforeend',
      `
         <li class="header__searchbar-dropdown-item" onclick="addParamToUrl('value' , '${search}')">
            <a class="header__searchbar-dropdown-link" href="#">${search}</a>
         </li>
         `
    );
  });

  //! handle Modal Cities

  const headerCity = document.querySelector('.header__city');
  const cityModalOverlay = document.querySelector('.city-modal__overlay');
  const citiesSelectedContainer = document.querySelector('#city-selected');
  const deleteAllCities = document.querySelector('#delete-all-cities');
  const cityModalAcceptBtn = document.querySelector('.city-modal__accept');
  const cityModalClose = document.querySelector('.city-modal__close');
  const cityModalError = document.querySelector('#city_modal_error');
  const cityModalCities = document.querySelector('.city-modal__cities');
  const cityModalInput = document.querySelector('.city-modal__input');
  const headerCategoryBtn = document.querySelector('.header__category-btn');
  const headerCategoryMenu = document.querySelector('.header__category-menu');
  const categoryModalOverlay = document.querySelector(
    '.category_modal_overlay'
  );
  const allCategoriesPosts = document.querySelector('#all-categories-posts');
  const categoriesList = document.querySelector('#categories-list');
  const categoryResults = document.querySelector('#category-results');
  const loginModalOverlay = document.querySelector('.login_modal_overlay');
  const loginModalHeaderBtn = document.querySelector(
    '.login-modal__header-btn'
  );
  const submitPhoneNumberBtn = document.querySelector(
    '.submit_phone_number_btn'
  );
  const loginBtn = document.querySelector('.login_btn');
  const phoneNumberInput = document.querySelector('.phone_Number_input');
  const codeInput = document.querySelector('.code_input');
  const reqNewCodeBtn = document.querySelector('.req_new_code_btn');
  const createPostBtn = document.querySelector('.create_post_btn');

  let localCities = null;
  const isUserLogin = await isLogin();

  headerCity?.addEventListener('click', async function () {
    showModal('city-modal', 'city-modal--active');

    const addCityToModal = function (cities) {
      // همون شهر های انتخاب شده برای بستن شهر ها که رنگ قرمز دارن
      citiesSelectedContainer.innerHTML = '';
      cities?.forEach(city => {
        citiesSelectedContainer.insertAdjacentHTML(
          'beforeend',
          `
          <div class="city-modal__selected-item">
              <span class="city-modal__selected-text">${city.name}</span>
              <button class="city-modal__selected-btn">
                <i class="city-modal__selected-icon bi bi-x" onclick="removeCitySelected('${city.id}')"></i>
              </button>
          </div>
        `
        );
      });
    };

    localCities = cities;
    addCityToModal(localCities);

    window.removeCitySelected = function (cityId) {
      localCities = localCities.filter(city => city.id !== cityId);
      if (!localCities.length) {
        setToLocalStorage('cities', [{ name: 'تهران', id: '301' }]);
        cityModalAcceptBtn.classList.replace(
          'city-modal__accept--active',
          'city-modal__accept'
        );
        cityModalError.style.display = 'block';
      } else {
        cityModalError.style.display = 'none';
        localCities;
        cityModalAcceptBtn.classList.replace(
          'city-modal__accept',
          'city-modal__accept--active'
        );
      }
      addCityToModal(localCities);
    };

    if (localCities.length) deleteAllCities.style.display = 'block';

    const unCheckedAllCities = function () {
      let checkBoxShape = null;
      const cityModalCitiesItem = document.querySelectorAll(
        '.city-modal__cities-item'
      );
      cityModalCitiesItem.forEach(cityItem => {
        checkBoxShape = cityItem.querySelector('div');
        if (!checkBoxShape) return;
        checkBoxShape.classList.remove('active');
      });
    };

    deleteAllCities.addEventListener('click', function () {
      unCheckedAllCities();
      citiesSelectedContainer.innerHTML = '';
      localCities = [];
      cityModalError.style.display = 'block';
      cityModalAcceptBtn.classList.replace(
        'city-modal__accept--active',
        'city-modal__accept'
      );
      deleteAllCities.style.display = 'none';
    });

    if (cityModalList) {
      let responseCities = await getAllCities();
      allCities = responseCities.data.provinces;

      const showProvinces = function (provinces) {
        cityModalList.innerHTML = '';
        provinces.forEach(province => {
          cityModalList.insertAdjacentHTML(
            'beforeend',
            `
            <li class="city-modal__cities-item province-item" data-province-id="${province.id}">
               <span>${province.name}</span>
               <i class="city-modal_cities-icon bi bi-chevron-left"></i>
            </li>
            `
          );
        });
      };
      showProvinces(allCities);

      window.showProvinces = showProvinces;

      const provinceItem = document.querySelectorAll('.province-item');

      provinceItem.forEach(province => {
        province.addEventListener('click', function (event) {
          cityModalList.innerHTML = '';

          const provinceID = event.target.getAttribute('data-province-id');
          const provinceName = event.target.querySelector('span').innerHTML;

          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================
          window.checkedAll = function () {
            const allCitiesCheckBox =
              document.querySelectorAll('#checkboxShape');

            const cityModalCitiesItem = document.querySelectorAll(
              '.city-modal__cities-item'
            );
            cityModalCitiesItem.forEach(city => {
              const citiesTitle = city.querySelector('span').innerHTML;
              const citiesId = city.id;
              if (citiesId) return;
              localCities.push({ name: citiesTitle, id: citiesId });
            });

            allCitiesCheckBox.forEach(city => city.classList.toggle('active'));

            cityModalAcceptBtn.classList.replace(
              'city-modal__accept',
              'city-modal__accept--active'
            );
          };
          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================
          // ==============================================================

          cityModalList.insertAdjacentHTML(
            'afterbegin',
            `
            <li class="city-modal__all-provinces  city-item">
              <span>بازگشت به تمام استان ها</span>
              <i class="bi bi-chevron-left"></i>
            </li>

            <li class="city-modal__cities-item city-item" onclick="checkedAll()">
              <span>تمامی شهر های ${provinceName}</span>
              <div id="checkboxShape"></div>
              <input id="city-item-checkbox" type="checkbox" />
            </li>
            `
          );

          const provinceCities = responseCities.data.cities.filter(
            city => city.province_id === Number(provinceID)
          );

          provinceCities.forEach(data => {
            //  اضافه کردن شهر های استان
            const isSelect = localCities.some(city => city.name === data.name);

            cityModalList.insertAdjacentHTML(
              'beforeend',
              `
               <li class="city-modal__cities-item city-item" id="city-${
                 data.id
               }">
                  <span>${data.name}</span>
                  <div id="checkboxShape" class="${
                    isSelect ? 'active' : ''
                  }"></div>
                  <input id="city-item-checkbox" type="checkbox" onchange="cityItemClickHandler('${
                    data.name
                  }' , '${data.id}')" />
               </li>
              `
            );
          });
          const cityModalAllProvinces = document.querySelector(
            '.city-modal__all-provinces'
          );
          cityModalAllProvinces.addEventListener('click', function () {
            showProvinces(responseCities.data.provinces);
          });
        });
        window.cityItemClickHandler = function (cityName, cityId) {
          const cityElement = document.querySelector(`#city-${cityId}`);
          const checkBox = cityElement.querySelector('input');
          const cityTitle = cityElement.querySelector('span').innerHTML;
          const checkBoxShape = cityElement.querySelector('div');

          checkBoxShape.classList.toggle('active');

          if (checkBoxShape.className.includes('active')) {
            updateSelectedCities(cityTitle, cityId);
            toggleCitiesHandle(localCities);
          } else {
            localCities = localCities.filter(city => {
              return city.name !== cityName;
            });
            addCityToModal(localCities);
            toggleCitiesHandle(localCities);
          }
        };
        const updateSelectedCities = (cityTitle, cityId) => {
          const isTitleRepeated = localCities.some(
            city => city.name === cityTitle
          );
          if (!isTitleRepeated) {
            localCities.push({ name: cityTitle, id: cityId });
            addCityToModal(localCities);
          }
        };
        const toggleCitiesHandle = function (cities) {
          if (cities.length) {
            cityModalError.style.display = 'none';
            deleteAllCities.style.display = 'block';
            cityModalAcceptBtn.classList.replace(
              'city-modal__accept',
              'city-modal__accept--active'
            );
          } else {
            deleteAllCities.style.display = 'none';
            cityModalError.style.display = 'block';
            cityModalAcceptBtn.classList.replace(
              'city-modal__accept--active',
              'city-modal__accept'
            );
          }
        };
      });

      cityModalInput.addEventListener('keyup', async function (event) {
        let searchValue = event.target.value.trim();
        if (!searchValue) {
          showProvinces(allCities);
          return;
        }
        const allLocation = await getAllCities();
        const cities = allLocation.data.cities;

        let filteredCities = cities.filter(city =>
          city.name.includes(searchValue)
        );
        addCitiesHtmlTemplate(filteredCities);
      });
    }
  });
  cityModalOverlay?.addEventListener('click', function () {
    cityModalError.style.display = 'none';
    hideModal('city-modal', 'city-modal--active');
    showProvinces(allCities);
    cityModalAcceptBtn.classList.replace(
      'city-modal__accept--active',
      'city-modal__accept'
    );
    cityModalCities.scrollTo(0, 0);
  });

  cityModalAcceptBtn?.addEventListener('click', function () {
    setToLocalStorage('cities', localCities);
    getAndShowCitiesInfo();
    hideModal('city-modal', 'city-modal--active');
    showProvinces(allCities);
    let selectedCitiesId = localCities.map(city => city.id).join('|');
    addParamToUrl('cities', selectedCitiesId);
  });
  cityModalClose?.addEventListener('click', function () {
    cityModalError.style.display = 'none';
    hideModal('city-modal', 'city-modal--active');
    showProvinces(allCities);
    cityModalAcceptBtn.classList.replace(
      'city-modal__accept--active',
      'city-modal__accept'
    );
    cityModalCities.scrollTo(0, 0);
  });

  //! handle search in cities
  const addCitiesHtmlTemplate = function (cities) {
    cityModalList.innerHTML = '';
    cities.forEach(data => {
      const isSelect = localCities.some(city => city.name === data.name);

      cityModalList.insertAdjacentHTML(
        'beforeend',
        `
          <li class="city-modal__cities-item city-item" id="city-${data.id}">
            <span>${data.name}</span>
            <div id="checkboxShape" class="${isSelect ? 'active' : ''}"></div>
            <input id="city-item-checkbox" type="checkbox" onchange="cityItemClickHandler('${
              data.name
            }' , '${data.id}')" />
          </li>
        `
      );
    });
  };

  //! handle category header modal

  headerCategoryBtn?.addEventListener('click', function () {
    showModal('header__category-menu', 'header__category-menu--active');
  });
  categoryModalOverlay?.addEventListener('click', function () {
    hideModal('header__category-menu', 'header__category-menu--active');
  });

  allCategoriesPosts?.addEventListener('click', function () {
    deleteUrlParam('categoryID');
  });

  const allCategories = await getAllCategories();
  ``;

  allCategories.forEach(category => {
    categoriesList?.insertAdjacentHTML(
      'beforeend',
      `
        <li class="header__category-menu-item" onmouseenter="hoverAndShowSubCategories('${category._id}')">
          <div class="header__category-menu-link">
            <div class="header__category-menu-link-right">
              <i class="header__category-menu-icon bi bi-house"></i>
              ${category.title}
            </div>
            <div class="header__category-menu-link-left">
              <i class="header__category-menu-arrow-icon bi bi-chevron-left"></i>
            </div>
          </div>
        </li>
      `
    );
  });

  //todo run with: onmouseenter
  window.hoverAndShowSubCategories = function (categoryId) {
    const subCategory = allCategories.find(
      category => category._id === categoryId
    );

    categoryResults ? (categoryResults.innerHTML = '') : '';

    subCategory.subCategories.forEach(subCategory => {
      categoryResults?.insertAdjacentHTML(
        'beforeend',
        `
          <div>
            <ul class="header__category-dropdown-list">
              <div class="header__category-dropdown-title" onclick="addParamToUrl('categoryID' , '${
                subCategory._id
              }')">${subCategory.title}</div>
              ${subCategory.subCategories
                .map(subSubCategory => {
                  return `
                <li class="header__category-dropdown-item" onclick="addParamToUrl('categoryID' , '${subSubCategory._id}')">
                  <a href="#" class="header__category-dropdown-link">${subSubCategory.title}</a>
                </li>
                `;
                })
                .join('')}
            </ul>
          </div>
        `
      );
    });
  };
  hoverAndShowSubCategories(allCategories[0]._id);

  loginModalOverlay?.addEventListener('click', function () {
    hideModal('login-modal', 'login-modal--active');
    phoneNumberInput.value = '';
    codeInput.value = '';
  });
  loginModalHeaderBtn?.addEventListener('click', function () {
    hideModal('login-modal', 'login-modal--active');
    phoneNumberInput.value = '';
    codeInput.value = '';
  });

  submitPhoneNumberBtn?.addEventListener('click', function (event) {
    event.preventDefault();
    submitPhoneNumber();
  });

  loginBtn?.addEventListener('click', function (event) {
    event.preventDefault();
    verifyCode();
  });

  reqNewCodeBtn?.addEventListener('click', function (event) {
    event.preventDefault();
    requestOtpAgain();
  });

  showDropDownItems();

  createPostBtn?.addEventListener('click', function () {
    if (isUserLogin) {
      location.href = '/pages/new.html';
    } else {
      showModal('login-modal', 'login-modal--active');
      hideModal('header__category-menu', 'header__category-menu--active');
    }
  });
});
