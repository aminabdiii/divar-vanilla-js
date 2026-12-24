import { getMe } from '../../../utils/shared.js';
import { logout } from '../../../utils/utils.js';

window.addEventListener('load', async function () {
  const userInfos = await getMe();
  console.log(userInfos);
  const phoneNumber = document.querySelector('#phone-number');
  const logoutBtn = document.querySelector('.logout-btn');

  if (!userInfos) location.href = '/pages/posts.html';
  // if (userInfos.role !== 'ADMIN') location.href = '/pages/posts.html';

  phoneNumber.innerHTML = userInfos.phone;

  logoutBtn.addEventListener('click', logout);
});
