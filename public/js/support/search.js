import { baseUrl } from '../../../utils/shared.js';
import { loadPage, getUrlParam } from '../../../utils/utils.js';

loadPage(async function () {
  const searchTitleSpan = document.querySelector('.search-title span');
  const breadcrumbSpan = document.querySelector('#breadcrumb span');
  const searchResults = document.querySelector('#search-results');

  const key = getUrlParam('key');

  const res = await fetch(`${baseUrl}/v1/support/articles/search?s=${key}`);
  const response = await res.json();

  searchTitleSpan.innerHTML = key;
  breadcrumbSpan.innerHTML = `نتایج جستوجوی ${key}`;

  response.data.articles.forEach(article => {
    searchResults.insertAdjacentHTML(
      'beforeend',
      `
      <a href="/pages/support/article.html?id=${article._id} " class="">
        <div>
          <p>${article.title}</p>
        </div>
        <i class="bi bi-chevron-left"></i>
      </a>
      `
    );
  });
});
