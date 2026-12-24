import {
  baseUrl,
  getAllSupportArticleAndCategory,
} from '../../utils/shared.js';

window.addEventListener('load', async function () {
  const loadingContainer = document.querySelector('#loading-container');
  const popularArticlesContainer = document.querySelector('#popular-articles');
  const createPostCategoriesContainer = document.querySelector(
    '#categories-container'
  );
  const searchInput = document.querySelector('#search-input');
  const removeIcon = document.querySelector('#remove-icon');
  const searchResult = this.document.querySelector('#search-result');

  searchInput.form.addEventListener('submit', function (event) {
    event.preventDefault();
    const keyword = searchInput.value.trim();
    if (keyword) {
      const params = new URLSearchParams({ key: keyword });
      location.href = `/pages/support/search.html?${params}`;
    }
  });

  const allCategoryArticle = await getAllSupportArticleAndCategory();

  loadingContainer.style.display = 'none';

  const popularCategoryArticle = allCategoryArticle.find(
    categoryArticle => categoryArticle.shortName === 'popular_articles'
  );
  const createPostCategoryArticle = allCategoryArticle.find(
    categoryArticle => categoryArticle.shortName === 'create_post'
  );

  popularCategoryArticle.articles.forEach(popularArticle => {
    popularArticlesContainer.insertAdjacentHTML(
      'beforeend',
      `
      <a href="./support/article.html?id=${popularArticle._id}" class="article">
        <p>${popularArticle.title}</p>
        <span class="line-clamp-3">${popularArticle.body}</span>
        <div>
          <i class="bi bi-arrow-left"></i>
          <p>ادامه مقاله</p>
        </div>
      </a>
      `
    );
  });

  createPostCategoryArticle.articles.forEach(howToCreatePost => {
    createPostCategoriesContainer.insertAdjacentHTML(
      'beforeend',
      `
      <a href="./support/articles.html?id=${createPostCategoryArticle._id}">
        <img src="${baseUrl}/${createPostCategoryArticle.pic.path}" width="64" height="64" alt="">
        <div>
          <p>${howToCreatePost.title}</p>
          <span class="line-clamp-1">
            ${howToCreatePost.body}
          </span>
        </div>
        <i class="bi bi-chevron-left"></i>
      </a>
      `
    );
  });

  const articles = allCategoryArticle.flatMap(category => category.articles);
  articles;

  searchInput.addEventListener('input', function (event) {
    if (event.target.value.trim()) {
      removeIcon.classList.add('active');
      searchResult.classList.add('active');

      let filteredArticles = articles.filter(article =>
        article.title.includes(event.target.value)
      );

      if (filteredArticles.length) {
        searchResult.innerHTML = `
        <a href="/pages/support/search.html?${new URLSearchParams({ key: event.target.value.trim() })}">
            <i class="bi bi-search"></i>
            ${event.target.value}
        </a>
        `;
        filteredArticles.forEach(article => {
          searchResult.insertAdjacentHTML(
            'beforeend',
            `
              <a href="/pages/support/article.html?id=${article._id}">
                <i class="bi bi-card-text"></i>
                ${article.title}
              </a>
            `
          );
        });
      } else {
        searchResult.innerHTML = `
         <a href="/pages/support/search.html?${new URLSearchParams({ key: event.target.value.trim() })}">
              <i class="bi bi-search"></i>
              ${event.target.value}
            </a>
        `;
      }

      removeIcon.addEventListener('click', function () {
        removeIcon.classList.remove('active');
        searchResult.classList.remove('active');
        searchInput.value = '';
      });
    } else {
      searchInput.value = '';
      removeIcon.classList.remove('active');
      searchResult.classList.remove('active');
    }
  });
});
