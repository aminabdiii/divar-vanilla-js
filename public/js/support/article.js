import {
  getSupportArticleDetails,
  getSameArticles,
} from '../../../utils/shared.js';
import { getUrlParam } from '../../../utils/utils.js';

window.addEventListener('load', async function () {
  const loadingContainer = document.querySelector('#loading-container');
  const breadCrumbSpan = document.querySelector('#breadcrumb span');
  const articleTitle = document.querySelector('#article-title');
  const articleBody = document.querySelector('#article-body');
  const sameArticlesContainer = document.querySelector('#same-articles');

  loadingContainer.style.display = 'none';

  const articleID = getUrlParam('id');

  const article = await getSupportArticleDetails(articleID);

  document.title = article.title;
  breadCrumbSpan.innerHTML = article.title;
  articleTitle.innerHTML = article.title;
  articleBody.innerHTML = article.body;

  const sameArticles = await getSameArticles(article.categories[0]);

  const sameArticleForThisPage = sameArticles.articles.filter(
    article => article._id !== articleID
  );

  sameArticleForThisPage.forEach(article => {
    sameArticlesContainer.insertAdjacentHTML(
      'beforeend',
      `
      <a href="./article.html?id=${article._id}">${article.title}</a>
      `
    );
  });
});
