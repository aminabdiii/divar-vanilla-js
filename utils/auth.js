import { baseUrl } from './shared.js';
import { setToLocalStorage, showSwal } from './utils.js';

const loginModal = document.querySelector('#login-modal');
const phoneNumberInput = document.querySelector('.phone_Number_input');
const step1LoginFormError = document.querySelector('.step-1-login-form__error');
const userNumberNotice = document.querySelector('.user_number_notice');
const requestTimerContainer = document.querySelector('.request_timer');
const requestTimer = document.querySelector('.request_timer span');
const reqNewCodeBtn = document.querySelector('.req_new_code_btn');
const codeInput = document.querySelector('.code_input');
const loadingContainer = document.querySelector('#loading-container');
const step2LoginFormError = document.querySelector('.step-2-login-form__error');

const submitPhoneNumber = async function () {
  const phoneRegex = RegExp(/^09\d{9}$/);
  const phoneNumber = phoneNumberInput.value.trim();
  const isValidPhoneNumber = phoneRegex.test(phoneNumber);

  if (isValidPhoneNumber) {
    step1LoginFormError.innerHTML = '';
    loadingContainer.classList.add('active-login-loader');
    try {
      const res = await fetch(`${baseUrl}/v1/auth/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone: phoneNumber }),
      });

      if (res.status === 200) {
        loginModal.classList.add('active_step_2');
        userNumberNotice.innerHTML = phoneNumber;

        let count = 30;
        requestTimer.innerHTML = 30;

        let timer = setInterval(() => {
          count--;
          requestTimer.innerHTML = count;
          if (count === 0) {
            clearInterval(timer);
            requestTimerContainer.style.display = 'none';
            reqNewCodeBtn.style.display = 'block';
          }
        }, 1000);
      } else {
        step1LoginFormError.innerHTML = 'ارسال کد انجام نشد. دوباره تلاش کنید.';
      }
    } catch {
      step1LoginFormError.innerHTML = 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.';
    } finally {
      loadingContainer.classList.remove('active-login-loader');
    }
  } else {
    step1LoginFormError.innerHTML = 'شماره تماس وارد شده معتبر نیست';
  }
};

const verifyCode = async function () {
  const otpRegex = RegExp(/^\d{4}$/);
  const otpCodeInputValue = codeInput.value;
  const isValidOtp = otpRegex.test(otpCodeInputValue);

  if (isValidOtp) {
    loadingContainer.classList.add('active-login-loader');
    try {
      const res = await fetch(`${baseUrl}/v1/auth/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phoneNumberInput.value,
          otp: otpCodeInputValue,
        }),
      });
      if (res.status === 200 || res.status === 201) {
        const response = await res.json();

        setToLocalStorage('token', response.data.token);
        step2LoginFormError.innerHTML = '';

        loginModal.style.display = 'none';
        showSwal(
          'با موفقیت وارد شدید',
          'success',
          'ورود به پنل کاربری',
          () => (location.href = './userPanel/verify.html')
        );
      } else {
        step2LoginFormError.innerHTML = 'کد وارد شده معتبر نیست';
      }
    } catch {
      step2LoginFormError.innerHTML = 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.';
    } finally {
      loadingContainer.classList.remove('active-login-loader');
    }
  }
};

const requestOtpAgain = async function () {
  requestTimerContainer.style.display = 'flex';
  const phoneNumber = phoneNumberInput.value.trim();
  step2LoginFormError.innerHTML = '';
  reqNewCodeBtn.style.display = 'none';
  loadingContainer.classList.add('active-login-loader');
  try {
    const res = await fetch(`${baseUrl}/v1/auth/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phone: phoneNumber }),
    });

    if (res.status === 200) {
      loginModal.classList.add('active_step_2');
      userNumberNotice.innerHTML = phoneNumber;

      let count = 30;
      requestTimer.innerHTML = 30;

      let timer = setInterval(() => {
        count--;
        requestTimer.innerHTML = count;
        if (count === 0) {
          clearInterval(timer);
          requestTimerContainer.style.display = 'none';
          reqNewCodeBtn.style.display = 'block';
        }
      }, 1000);
    } else {
      step2LoginFormError.innerHTML = 'ارسال مجدد کد انجام نشد. دوباره تلاش کنید.';
      requestTimerContainer.style.display = 'none';
      reqNewCodeBtn.style.display = 'block';
    }
  } catch {
    step2LoginFormError.innerHTML = 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.';
    requestTimerContainer.style.display = 'none';
    reqNewCodeBtn.style.display = 'block';
  } finally {
    loadingContainer.classList.remove('active-login-loader');
  }
};

export { submitPhoneNumber, verifyCode, requestOtpAgain };
