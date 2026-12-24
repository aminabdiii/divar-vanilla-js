import { loadPage, getToken, logout } from '../../../utils/utils.js';
import { baseUrl, getMe } from './../../../utils/shared.js';

loadPage(async function () {
  const sidebarPhoneNumber = document.querySelector('#sidebar-phone-number');

  const logoutBtn = document.querySelector('#logout-btn');

  const token = getToken();
  const userInfos = await getMe();

  if (!userInfos) {
    location.href = '/pages/posts.html';
    return;
  }
  console.log(userInfos.role);

  sidebarPhoneNumber.innerHTML = `تلفن ${userInfos.phone}`;

  logoutBtn.addEventListener('click', logout);

});
