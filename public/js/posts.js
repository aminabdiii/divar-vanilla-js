import {
  getPosts,
  getAllCategories,
  getAllSubCategories,
} from '../../utils/shared.js';
import {
  getFromLocalStorage,
  addParamToUrl,
  calculateRelativeTime,
  getUrlParam,
  deleteUrlParam,
} from '../../utils/utils.js';

window.addEventListener('load', async function () {
  const categoryID = getUrlParam('categoryID');
  const searchValue = getUrlParam('value');
  const baseUrl = 'https://divarapi.liara.run';
  const loader = document.querySelector('#loading-container');
  const postsContainer = document.querySelector('#posts-container');
  const cities = getFromLocalStorage('cities');

  const citiesIDs = cities.map(city => city.id).join('|');

  let backupPosts = null;
  let appliedFilter = {};

  const generatePosts = function (posts) {
    postsContainer.innerHTML = '';
    if (posts.length) {
      posts.forEach(post => {
        let relativeTime = calculateRelativeTime(post.createdAt);
        postsContainer.insertAdjacentHTML(
          'beforeend',
          `
             <div class="col-4">
               <div class="product-card">
                  <div class="product-card__right">
                     <div class="product-card__right-top">
                           <a class="product-card__link" href="post.html?id=${
                             post._id
                           }">${post.title}</a>
                     </div>
                     <div class="product-card__right-bottom">
                           <span class="product-card__condition">${
                             post.dynamicFields[0].data
                           }</span>
                           <span class="product-card__price">${post.price.toLocaleString()} تومان</span>
                           <span class="product-card__time">${relativeTime}</span>
                     </div>
                  </div>
                  <div class="product-card__left">
                     <i class="product-card__icon bi bi-chat"></i>
                     <a href="post.html?id=${post._id}">
                     ${
                       post.pics.length
                         ? `<img class="product-card__img img-fluid" src="${baseUrl}/${post.pics[0].path}">`
                         : '<img class="product-card__img img-fluid" src="/public/images/main/noPicture.png"/>'
                     }
                     </a>
                  </div>
               </div>
             </div>
            `
        );
      });
    } else {
      postsContainer.insertAdjacentHTML(
        'beforeend',
        `<p class="alert alert-danger empty">هیچ آگهی ای یافت نشد</p>`
      );
    }
  };

  getPosts(citiesIDs).then(posts => {
    backupPosts = posts;
    citiesIDs;
    generatePosts(posts);
  });

  window.categoryClickHandler = function (categoryId) {
    addParamToUrl('categoryID', categoryId);
  };

  window.deleteUrlParam = deleteUrlParam;

  const createSubCategories = function (subCategory) {
    return `<li class="subCategory ${
      subCategory._id === categoryID ? 'active-subCategory' : ''
    }" onclick="categoryClickHandler('${subCategory._id}')">${
      subCategory.title
    }</li>`;
  };

  const filterGenerator = function (subCategory) {
    const sidebarFiltersContainer = document.querySelector('.sidebar__filters');

    subCategory.filters?.forEach(filter => {
      if (filter.type === 'selectbox') {
        sidebarFiltersContainer.insertAdjacentHTML(
          'beforebegin',
          `
                <div class="accordion accordion-flush" id="accordionFlushExample">
                  <div class="accordion-item">
                    <h2 class="accordion-header">
                      <button
                        class="accordion-button collapsed"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#accordion-${filter.slug}"
                        aria-expanded="false"
                        aria-controls="accordion-${filter.name}"
                      >
                        <span class="sidebar__filter-title">${
                          filter.name
                        }</span>
                      </button>
                    </h2>
                    <div
                      id="accordion-${filter.slug}"
                      class="accordion-collapse collapse"
                      aria-labelledby="accordion-${filter.name}"
                      data-bs-parent="#accordionFlushExample"
                    >
                      <div class="accordion-body">
                        <select class="selectbox" onchange="selectBoxFilterHandler(event.target.value , '${
                          filter.slug
                        }')">
                          ${filter.options
                            .sort((a, b) => b - a)
                            .map(
                              option =>
                                `<option value='${option}'>${option}</option>`
                            )}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              `
        );
      } else if (filter.type === 'selectbox') {
        sidebarFiltersContainer.insertAdjacentHTML(
          'afterbegin',
          `
                <div class="sidebar__filter">
                  <label class="switch">
                    <input id="exchange_controll" class="icon-controll" type="checkbox" />
                    <span class="slider round"></span>
                  </label>
                  <p>${filter.name}</p>
                </div>
              `
        );
      }
    });
  };

  const findCategoryOrChildInfos = function (arrayCategory) {
    return arrayCategory.find(
      childOrParentCategory => childOrParentCategory._id === categoryID
    );
  };
  const findCategoryInfosFromID = function (arrayCategory, id) {
    return arrayCategory.find(category => category._id === id);
  };

  const categories = await getAllCategories();
  const GetSubCategories = categories.flatMap(
    category => category.subCategories
  );

  loader.style.display = 'none';
  const categoriesContainer = document.querySelector('.sidebar__category-list');
  categoriesContainer.innerHTML = '';

  if (!categoryID) {
    categories.forEach(category => {
      categoriesContainer.insertAdjacentHTML(
        'beforeend',
        `
            <div class="sidebar__category-link" id="category-${category._id}">
               <div class="sidebar__category-link_details" onclick="categoryClickHandler('${category._id}')">
                  <i class="sidebar_category-icon bi bi-house"></i>
                  <p>${category.title}</p>
               </div>
            </div>
            `
      );
    });
  } else {
    // اگر دسته بندی ای انتخاب شده باشد
    const findCategoryFromQueryParam = categories.find(
      category => category._id === categoryID
    );

    if (findCategoryFromQueryParam) {
      categoriesContainer.insertAdjacentHTML(
        'beforeend',
        `
                  <div class="all-categories" onclick=deleteUrlParam('categoryID')>
                     <p>همه آگهی ها</p>
                     <i class="bi bi-arrow-right"></i>
                  </div>

                  <div class="sidebar__category-link active-category">
                     <div class="sidebar__category-link_details"
                     onclick="categoryClickHandler('${
                       findCategoryFromQueryParam._id
                     }')">

                        <i class="sidebar_category-icon bi bi-house"></i>
                        <p>${findCategoryFromQueryParam.title}</p>

                     </div>
                     <ul class="subCategory-list">
                        ${findCategoryFromQueryParam.subCategories
                          .map(sub => {
                            return createSubCategories(sub);
                          })
                          .join('')}
                     </ul>
                  </div>
               `
      );
    } else {
      //  اگر ساب کتگوری انتخاب شده باشد
      const findSubCategoryFromQueryParam = GetSubCategories.find(
        subCategory => subCategory._id === categoryID
      );
      if (findSubCategoryFromQueryParam) {
        categoriesContainer.insertAdjacentHTML(
          'beforeend',
          `
            <div class="all-categories" onclick=deleteUrlParam('categoryID')>
                <p>همه آگهی ها</p>
                <i class="bi bi-arrow-right"></i>
            </div>
            <div class="sidebar__category-link active-category" id="category-${
              findSubCategoryFromQueryParam._id
            }">
                <div class="sidebar__category-link_details"
                onclick="categoryClickHandler('${
                  findSubCategoryFromQueryParam._id
                }')">

                  <i class="sidebar_category-icon bi bi-house"></i>
                  <p>${findSubCategoryFromQueryParam.title}</p>

                </div>
                <ul class="subCategory-list">
                  ${findSubCategoryFromQueryParam.subCategories
                    .map(sub => {
                      return createSubCategories(sub);
                    })
                    .join('')}
                </ul>
            </div>
                  `
        );

        filterGenerator(findSubCategoryFromQueryParam);
      } else {
        const getSubSubCategories = GetSubCategories.flatMap(
          categories => categories.subCategories
        );

        const findSubSubCategoryFromQueryParam =
          findCategoryOrChildInfos(getSubSubCategories);

        const subSubParent = findCategoryInfosFromID(
          GetSubCategories,
          findSubSubCategoryFromQueryParam.parent
        );
        subSubParent;
        filterGenerator(findSubSubCategoryFromQueryParam);

        if (findSubSubCategoryFromQueryParam) {
          categoriesContainer.insertAdjacentHTML(
            'beforeend',
            `
              <div class="all-categories" onclick=deleteUrlParam('categoryID')>
                  <p>همه آگهی ها</p>
                  <i class="bi bi-arrow-right"></i>
              </div>
              <div class="sidebar__category-link active-category">
                  <div class="sidebar__category-link_details" onclick="categoryClickHandler('${
                    subSubParent._id
                  }')">
                    <i class="sidebar_category-icon bi bi-house"></i>
                    <p>${subSubParent.title}</p>
                  </div>
                  <ul class="subCategory-list">
                    ${subSubParent.subCategories
                      .map(subSubCategories => {
                        return createSubCategories(subSubCategories);
                      })
                      .join('')}
                  </ul>
              </div>
            `
          );
        }
      }
    }
  }

  const removeSearchValueIcon = document.querySelector(
    '#remove-search-value-icon'
  );
  const globalSearchInput = this.document.querySelector('#global_search_input');
  if (searchValue) {
    removeSearchValueIcon.style.display = 'block';
    globalSearchInput.value = searchValue;

    removeSearchValueIcon.addEventListener('click', event => {
      globalSearchInput.value = '';
      deleteUrlParam('value');
      removeSearchValueIcon.style.display = 'none';
    });
  }

  const justPhotoControl = document.querySelector('#just_photo_controll');
  const exchangeControl = document.querySelector('#exchange_controll');
  const maxPriceSelectBox = document.querySelector('#max-price-selectbox');
  const minPriceSelectBox = document.querySelector('#min-price-selectbox');

  const applyFilter = function () {
    const minimumPrice = minPriceSelectBox.value;
    const maximumPrice = maxPriceSelectBox.value;

    let posts = [...backupPosts];
    let filteredPosts = posts;

    for (const slug in appliedFilter) {
      filteredPosts = posts.filter(post => {
        return post.dynamicFields.find(field => {
          return field.data === appliedFilter[slug] && field.slug === slug;
        });
      });
      filteredPosts;
    }

    if (justPhotoControl.checked) {
      filteredPosts = posts.filter(post => post.pics.length);
      filteredPosts;
    }
    if (exchangeControl.checked) {
      filteredPosts = posts.filter(post => post.exchange);
    }

    //  minimum and maximum
    if (maximumPrice !== 'default' && minimumPrice !== 'default') {
      filteredPosts = posts.filter(
        post => post.price <= maximumPrice && post.price >= minimumPrice
      );
    } else if (maximumPrice !== 'default') {
      filteredPosts = posts.filter(post => post.price <= maximumPrice);
    } else if (minimumPrice !== 'default') {
      filteredPosts = posts.filter(post => post.price >= minimumPrice);
    }
    generatePosts(filteredPosts);
  };

  justPhotoControl.addEventListener('change', function () {
    applyFilter();
  });
  exchangeControl.addEventListener('change', function () {
    applyFilter();
  });
  maxPriceSelectBox?.addEventListener('change', function () {
    applyFilter();
  });
  minPriceSelectBox?.addEventListener('change', function () {
    applyFilter();
  });

  window.selectBoxFilterHandler = function (value, slug) {
    appliedFilter[slug] = value;

    applyFilter();
  };
});
//
