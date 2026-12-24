import { getToken, logout } from '../../../utils/utils.js';
import { baseUrl, getMe } from './../../../utils/shared.js';

window.addEventListener('load', async function () {
  const sidebarPhoneNumber = document.querySelector('#sidebar-phone-number');

  const logoutBtn = document.querySelector('#logout-btn');
  const loading = document.querySelector('#loading-container');

  const token = getToken();
  const userInfos = await getMe();

  if (!userInfos) {
    location.href = '/pages/posts.html';
  }
  console.log(userInfos.role);

  sidebarPhoneNumber.innerHTML = `تلفن ${userInfos.phone}`;

  logoutBtn.addEventListener('click', logout);

  loading.style.display = 'none';
});
