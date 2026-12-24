import { baseUrl, getAllCategories } from '../../utils/shared.js';
import { hideModal, isLogin } from '../../utils/utils.js';

window.addEventListener('load', async function () {
  const isUserLogin = await isLogin();
  if (!isUserLogin) location.href = '/pages/posts.html';

  const categoriesContainer = document.querySelector('#categories');
  const loadingContainer = document.querySelector('#loading-container');
  const showCategories = document.querySelector('#show-categoies');
  const descriptionCheckbox = document.querySelector('#description-checkbox');
  const guide = document.querySelector('.guide');
  const searchInput = document.querySelector('#search-input');
  const removeIcon = document.querySelector('#remove-icon');
  const resultContainer = document.querySelector('#result-container');

  const categories = await getAllCategories();

  loadingContainer.style.display = 'none';

  const generateCategories = function (categories, title, id) {
    categoriesContainer.innerHTML = '';
    if (title) {
      categoriesContainer.insertAdjacentHTML(
        'beforeend',
        `
          <div class="box" onclick="${
            id ? `categoryClickHandler('${id}')` : 'backToAll()'
          }">
            <div>
                <p>بازگشت به ${title}</p>
            </div>
            <i class="bi bi-chevron-left"></i>
          </div>
        `
      );
    }
    categories.forEach(category => {
      categoriesContainer.insertAdjacentHTML(
        'beforeend',
        `
        <div class="box" onclick="categoryClickHandler('${category._id}')">
          <div>
              <i class="bi bi-house-door"></i>
              <p>${category.title}</p>
          </div>
           <i class="bi bi-chevron-left"></i>
          ${
            descriptionCheckbox?.checked
              ? `
              <span class="w-full">
                ${category.description}
              </span>
              `
              : ''
          }
        </div>
        `
      );
    });
  };

  showCategories.addEventListener('click', function () {
    showCategories.style.display = 'none';
    guide.style.display = 'flex';
    generateCategories(categories);
  });

  descriptionCheckbox.addEventListener('change', function () {
    generateCategories(categories);
  });

  window.categoryClickHandler = function (categoryID) {
    const mainCategory = categories.find(
      category => category._id === categoryID
    );
    const allSubCategory = categories.flatMap(
      category => category.subCategories
    );

    if (mainCategory) {
      guide.style.display = 'none';
      generateCategories(mainCategory.subCategories, 'تمام دسته بندی ها');
    } else {
      const subCategory = allSubCategory.find(
        subCategory => subCategory._id === categoryID
      );
      if (subCategory) {
        const parentSubSubCategory = categories.find(
          category => category._id === subCategory.parent
        );
        generateCategories(
          subCategory.subCategories,
          `تمام ${parentSubSubCategory.title} `,
          parentSubSubCategory._id
        );
      } else {
        location.href = `/pages/new/registerPost.html?subCategoryId=${categoryID}`;
      }
    }
  };

  window.backToAll = function () {
    location.href = '/pages/new.html';
  };

  const res = await fetch(`${baseUrl}/v1/category/sub`);
  const response = await res.json();
  const allSubCategories = response.data.categories;

  searchInput.addEventListener('keyup', function (event) {
    resultContainer.innerHTML = '';

    if (event.target.value.trim()) {
      removeIcon.classList.add('active');
      resultContainer.classList.add('active');
      const filteredSubCategories = allSubCategories.filter(subCategory =>
        subCategory.title.includes(event.target.value.trim())
      );
      if (filteredSubCategories.length) {
        filteredSubCategories.forEach(subCategory => {
          resultContainer.insertAdjacentHTML(
            'beforeend',
            `
            <a href="/pages/new/registerPost.html?subCategoryId=${subCategory._id}" class="search-result">
              <p>${subCategory.title}</p>
              <i class="bi bi-chevron-left"></i>
            </a>
            `
          );
        });
      } else {
        resultContainer.insertAdjacentHTML(
          'beforeend',
          `
          <div>
            <p>برای جستجوی شما دسته‌ای پیدا نشد. در فهرست زیر دستهٔ درست را انتخاب کنید.</p>
          </div>
          `
        );
      }
    } else {
      searchInput.value = '';
      removeIcon.classList.remove('active');
      resultContainer.classList.remove('active');
    }
  });

  removeIcon.addEventListener('click', function () {
    searchInput.value = '';
    removeIcon.style.display = 'none';
    resultContainer.innerHTML = '';
    resultContainer.classList.remove('active');
  });
});
