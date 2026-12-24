import { baseUrl, getMe } from '../../../utils/shared.js';
import { getToken } from '../../../utils/utils.js';

window.addEventListener('load', async function () {
  const verifyInput = document.querySelector('#verify-input');
  const phoneNumber = document.querySelector('#phone-number');
  const verifyForm = document.querySelector('.verify__national-code-form');
  const verifyBtn = document.querySelector('#verify-btn');
  const verifyContainer = document.querySelector('#verify-container');
  const verifyError = document.querySelector('#verify-error');

  const token = getToken();

  const userInfos = await getMe();
  if (!userInfos) return;

  if (userInfos.verified) {
    verifyContainer.innerHTML = '';
    verifyContainer.insertAdjacentHTML(
      'beforeend',
      `
      <div class="verified">
        <p>تایید هویت شده</p>
        <span>تایید هویت شما شما در فروردين 1402 از طريق کد ملی انجام شد.</span>
        <img
          width="100"
          height="100"
          src="https://img.icons8.com/ios/100/approval--v1.png"
          alt="approval--v1"
        />
      </div>
      `
    );
  }

  verifyForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const confirmCode = RegExp(/^\d{10}$/);
    const confirmCodeResult = confirmCode.test(verifyInput.value);

    if (confirmCodeResult) {
      const res = await fetch(`${baseUrl}/v1/user/identity`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nationalCode: verifyInput.value }),
      });

      const response = await res.json();

      if (res.status === 200) {
        verifyContainer.innerHTML = '';
        verifyContainer.insertAdjacentHTML(
          'beforeend',
          `
            <div class="verified">
              <p>تایید هویت شده</p>
              <span>تایید هویت شما شما در فروردين 1402 از طريق کد ملی انجام شد.</span>
              <img
                width="100"
                height="100"
                src="https://img.icons8.com/ios/100/approval--v1.png"
                alt="approval--v1"
              />
            </div>
          `
        );
      } else {
        verifyError.style.display = 'flex';
      }
    } else {
      verifyError.style.display = 'flex';
    }
  });

  verifyBtn.disabled = userInfos.verified;
  phoneNumber.innerHTML = `${userInfos.phone} فعال است`;
});
