import {
  baseUrl,
  getAllSupportArticleAndCategory,
} from '../../../utils/shared.js';
import { getUrlParam } from '../../../utils/utils.js';

window.addEventListener('load', async function () {
  const categoryID = getUrlParam('id');

  const loadingContainer = document.querySelector('#loading-container');
  const breadcrumbSpan = document.querySelector('#breadcrumb span');
  const categoryInfo = document.querySelector('#category-info');
  const articlesContainer = document.querySelector('#articles');

  const categories = await getAllSupportArticleAndCategory();
  loadingContainer.style.display = 'none';

  const category = categories.find(category => category._id === categoryID);
  category;

  breadcrumbSpan.innerHTML = category.name;
  categoryInfo.insertAdjacentHTML(
    'beforeend',
    `
      <img class="category-info-icon" src="${baseUrl}/${category.pic.path}" alt="" />
      <p class="category-info-title">${category.name}</p>
    `
  );

  category.articles.forEach(article => {
    articlesContainer.insertAdjacentHTML(
      'beforeend',
      `
        <a href="../support/article.html?id=${article._id}" class="article">
          <div>
            <p>${article.title}</p>
            <span class="line-clamp-3">${article.body}</span>
          </div>
          <i class="bi bi-arrow-left"></i>
        </a>
      `
    );
  });
});
