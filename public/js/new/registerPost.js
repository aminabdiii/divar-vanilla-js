import { baseUrl, getAllCities } from '../../../utils/shared.js';
import { getToken, getUrlParam, showSwal } from '../../../utils/utils.js';

window.addEventListener('load', async function () {
  const categoryId = getUrlParam('subCategoryId');
  const categoryDetailsParagraph = document.querySelector(
    '.category_details p'
  );
  const loadingContainer = document.querySelector('#loading-container');
  const dynamicFields = document.querySelector('#dynamic-fields');
  const registerForm = document.querySelector('#register-post-form');
  const registerBtn = document.querySelector('#register-btn');
  const neighborhoodSelectInput = document.querySelector(
    '#neighborhood-select'
  );
  const citySelectInput = document.querySelector('#city-select');
  const uploader = document.querySelector('#uploader');
  const imagesContainer = document.querySelector('#images-container');
  const postTitleInput = document.querySelector('#post-title-input');
  const postDescriptionTextarea = document.querySelector(
    '#post-description-textarea'
  );
  const postPriceInput = document.querySelector('#post-price-input');
  const exchangeCheckbox = document.querySelector('#exchange-checkbox');

  const res = await fetch(`${baseUrl}/v1/category/sub`);
  const response = await res.json();
  const allSubCategories = response.data.categories;

  let requestBodyCreatePost = {};
  let images = [];
  const token = getToken();

  const filteredCategoryByID = allSubCategories.find(
    subCategory => subCategory._id === categoryId
  );
  filteredCategoryByID;

  categoryDetailsParagraph.innerHTML = filteredCategoryByID.title;

  filteredCategoryByID.productFields.forEach(field => {
    //  (field);

    dynamicFields.insertAdjacentHTML(
      'beforeend',
      `
        ${
          field.type === 'selectbox'
            ? `
                <div class="group">
                  <p class="field-title">${field.name}</p>
                  <div class="field-box">
                    <select required="required" onchange="fieldsChangedHandler('${
                      field.slug
                    }' , event.target.value)">
                      <option value="default">انتخاب</option>
                      ${field.options
                        .map(option => {
                          return `<option value="${option}">${option}</option>`;
                        })
                        .join('')}
                    </select>
                    <!-- <svg>
                      <use xlink:href="#select-arrow-down"></use>
                    </svg> -->
                  </div>
                  <svg class="sprites">
                    <symbol id="select-arrow-down" viewbox="0 0 10 6">
                      <polyline points="1 1 5 5 9 1"></polyline>
                    </symbol>
                  </svg>
                </div>
              `
            : `
                <div class="group checkbox-group">
                  <input class="checkbox" onchange="fieldsChangedHandler('${field.slug}' , event.target.checked)" type="checkbox" />
                  <p>${field.name}</p>
                </div>
              `
        }
      `
    );
  });

  filteredCategoryByID.productFields.forEach(field => {
    if (field.type === 'checkbox') {
      requestBodyCreatePost[field.slug] = false;
    } else {
      requestBodyCreatePost[field.slug] = null;
    }
  });

  window.fieldsChangedHandler = function (slug, data) {
    requestBodyCreatePost[slug] = data;
  };

  //! use choices npm ==================================================
  const allLocation = await getAllCities();

  loadingContainer.style.display = 'none';

  const filteredByNeighborhoods = allLocation.data.neighborhoods;
  const allCities = allLocation.data.cities;

  const neighborhoodCities = filteredByNeighborhoods.filter(
    neighborhood => neighborhood.city_id === 301
  );
  const neighborhoodSelectConfigs = new Choices(neighborhoodSelectInput);
  const citySelectConfigs = new Choices(citySelectInput);

  const neighborChoices = [
    {
      value: 'default',
      label: 'انتخاب محله',
      disabled: true,
      selected: true,
    },
    ...neighborhoodCities.map(neighborhoodCity => {
      return {
        value: neighborhoodCity.id,
        label: neighborhoodCity.name,
      };
    }),
  ];

  neighborhoodSelectConfigs.setChoices(
    neighborChoices,
    'value',
    'label',
    false
  );

  const cityChoices = [
    ...allCities.map(neighborhoodCity => {
      return {
        value: neighborhoodCity.id,
        label: neighborhoodCity.name,
        selected: neighborhoodCity.name === 'تهران' ? true : false,
      };
    }),
  ];

  citySelectConfigs.setChoices(cityChoices, 'value', 'label', false);

  citySelectInput.addEventListener('addItem', function (event) {
    const neighborhoodCities = filteredByNeighborhoods.filter(
      neighborhood => neighborhood.city_id === event.detail.value
    );
    neighborhoodSelectConfigs.clearStore();

    if (neighborhoodCities.length) {
      const neighborChoices = [
        {
          value: 'default',
          label: 'انتخاب محله',
          disabled: true,
          selected: true,
        },
        ...neighborhoodCities.map(neighborhoodCity => {
          return {
            value: neighborhoodCity.id,
            label: neighborhoodCity.name,
          };
        }),
      ];

      neighborhoodSelectConfigs.setChoices(
        neighborChoices,
        'value',
        'label',
        false
      );
    } else {
      neighborhoodSelectConfigs.setChoices(
        [
          {
            value: 'default',
            label: ' محله ای یافت نشد',
            disabled: true,
            selected: true,
          },
        ],
        'value',
        'label',
        false
      );
    }
  });

  //! IMAGE UPLOADER HANDLE ==================================================

  uploader.addEventListener('change', function (event) {
    if (!event.target.files.length) return;
    let typeofFile = event.target.files[0].type;
    if (
      typeofFile !== 'image/jpeg' &&
      typeofFile !== 'image/jpg' &&
      typeofFile !== 'image/png'
    ) {
      showSwal('فرمت فایل ناشناخته است', 'error', 'تلاش مجدد', () => {});
      return;
    }
    if (event.target.files[0].size > 1048576) {
      showSwal(
        'لطفا عکسی با حجم کمتر از یک مگابایت آپلود کنید',
        'error',
        'تلاش مجدد',
        () => {}
      );
      return;
    }
    images.push(event.target.files[0]);

    generateImage(images);
  });

  const generateImage = function (images) {
    imagesContainer.innerHTML = '';
    images.forEach(image => {
      const fileReader = new FileReader();
      fileReader.onloadend = function (event) {
        const imageName = image.name;
        imagesContainer.insertAdjacentHTML(
          'beforeend',
          `
            <div class="image-box">
              <div>
                <i class="bi bi-trash" onclick="removeImages('${imageName}')"></i>
              </div>
              <img src="${event.currentTarget.result}" alt="post-image" />
            </div>
          `
        );
      };
      fileReader.readAsDataURL(image);
    });
  };

  window.removeImages = function (imageName) {
    images = images.filter(image => image.name !== imageName);
    generateImage(images);
  };

  //! HANDLE MAP ==================================================
  let iconStatus = 'FIRST_ICON';
  let mapView = { x: 35.715298, y: 51.404343 };
  let markerIcon = null;
  let map = L.map('map').setView([35.715298, 51.404343], 13);

  let firstIcon = L.icon({
    iconUrl:
      'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB3aWR0aD0iMjciIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCAyNyA0OCI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9InBpbi1hIiB4MT0iNTAlIiB4Mj0iNTAlIiB5MT0iMCUiIHkyPSIxMDAlIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI0E2MjYyNiIgc3RvcC1vcGFjaXR5PSIuMzIiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjQTYyNjI2Ii8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogICAgPHBhdGggaWQ9InBpbi1jIiBkPSJNMTguNzk0MzMzMywxNC40NjA0IEMxOC43OTQzMzMzLDE3LjQwNTQ1OTkgMTYuNDA3NDQ5NiwxOS43OTM3MzMzIDEzLjQ2MDEwNDcsMTkuNzkzNzMzMyBDMTAuNTE0NTUwNCwxOS43OTM3MzMzIDguMTI3NjY2NjcsMTcuNDA1NDU5OSA4LjEyNzY2NjY3LDE0LjQ2MDQgQzguMTI3NjY2NjcsMTEuNTE1MzQwMSAxMC41MTQ1NTA0LDkuMTI3MDY2NjcgMTMuNDYwMTA0Nyw5LjEyNzA2NjY3IEMxNi40MDc0NDk2LDkuMTI3MDY2NjcgMTguNzk0MzMzMywxMS41MTUzNDAxIDE4Ljc5NDMzMzMsMTQuNDYwNCIvPgogICAgPGZpbHRlciBpZD0icGluLWIiIHdpZHRoPSIyMzEuMiUiIGhlaWdodD0iMjMxLjIlIiB4PSItNjUuNiUiIHk9Ii00Ni45JSIgZmlsdGVyVW5pdHM9Im9iamVjdEJvdW5kaW5nQm94Ij4KICAgICAgPGZlT2Zmc2V0IGR5PSIyIiBpbj0iU291cmNlQWxwaGEiIHJlc3VsdD0ic2hhZG93T2Zmc2V0T3V0ZXIxIi8+CiAgICAgIDxmZUdhdXNzaWFuQmx1ciBpbj0ic2hhZG93T2Zmc2V0T3V0ZXIxIiByZXN1bHQ9InNoYWRvd0JsdXJPdXRlcjEiIHN0ZERldmlhdGlvbj0iMiIvPgogICAgICA8ZmVDb2xvck1hdHJpeCBpbj0ic2hhZG93Qmx1ck91dGVyMSIgdmFsdWVzPSIwIDAgMCAwIDAgICAwIDAgMCAwIDAgICAwIDAgMCAwIDAgIDAgMCAwIDAuMjQgMCIvPgogICAgPC9maWx0ZXI+CiAgPC9kZWZzPgogIDxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCI+CiAgICA8cGF0aCBmaWxsPSJ1cmwoI3Bpbi1hKSIgZD0iTTEzLjA3MzcsMS4wMDUxIEM1LjgwMzIsMS4yMTUxIC0wLjEzOTgsNy40Njg2IDAuMDAyNywxNC43MzkxIEMwLjEwOTIsMjAuMTkwMSAzLjQ1NTcsMjQuODQ2MSA4LjE5NTcsMjYuODYzNiBDMTAuNDUzMiwyNy44MjUxIDExLjk3MTIsMjkuOTc0NiAxMS45NzEyLDMyLjQyODYgTDExLjk3MTIsMzkuNDExNTUxNCBDMTEuOTcxMiw0MC4yMzk1NTE0IDEyLjY0MTcsNDAuOTExNTUxNCAxMy40NzEyLDQwLjkxMTU1MTQgQzE0LjI5OTIsNDAuOTExNTUxNCAxNC45NzEyLDQwLjIzOTU1MTQgMTQuOTcxMiwzOS40MTE1NTE0IEwxNC45NzEyLDMyLjQyNTYgQzE0Ljk3MTIsMzAuMDEyMSAxNi40MTcyLDI3LjgzNDEgMTguNjQ0NywyNi45MDU2IEMyMy41MTY3LDI0Ljg3NzYgMjYuOTQxMiwyMC4wNzYxIDI2Ljk0MTIsMTQuNDcwNiBDMjYuOTQxMiw2Ljg5ODYgMjAuNjkzNywwLjc4NjEgMTMuMDczNywxLjAwNTEgWiIvPgogICAgPHBhdGggZmlsbD0iI0E2MjYyNiIgZmlsbC1ydWxlPSJub256ZXJvIiBkPSJNMTMuNDcwNiw0Ny44MTIgQzEyLjU1NTYsNDcuODEyIDExLjgxNDYsNDcuMDcxIDExLjgxNDYsNDYuMTU2IEMxMS44MTQ2LDQ1LjI0MSAxMi41NTU2LDQ0LjUgMTMuNDcwNiw0NC41IEMxNC4zODU2LDQ0LjUgMTUuMTI2Niw0NS4yNDEgMTUuMTI2Niw0Ni4xNTYgQzE1LjEyNjYsNDcuMDcxIDE0LjM4NTYsNDcuODEyIDEzLjQ3MDYsNDcuODEyIFoiLz4KICAgIDx1c2UgZmlsbD0iIzAwMCIgZmlsdGVyPSJ1cmwoI3Bpbi1iKSIgeGxpbms6aHJlZj0iI3Bpbi1jIi8+CiAgICA8dXNlIGZpbGw9IiNGRkYiIHhsaW5rOmhyZWY9IiNwaW4tYyIvPgogIDwvZz4KPC9zdmc+Cg==',
    iconSize: [30, 30],
  });

  let secondIcon = L.icon({
    iconUrl:
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCA1MCA1MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjUiIGN5PSIyNSIgcj0iMjUiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0yNSA0OUMxMS44IDQ5IDEgMzguMiAxIDI1QzEgMTEuOCAxMS44IDEgMjUgMUMzOC4yIDEgNDkgMTEuOCA0OSAyNUM0OSAzOC4yIDM4LjIgNDkgMjUgNDlaTTI1IDUuOEMxNC40NCA1LjggNS44IDE0LjQ0IDUuOCAyNUM1LjggMzUuNTYgMTQuNDQgNDQuMiAyNSA0NC4yQzM1LjU2IDQ0LjIgNDQuMiAzNS41NiA0NC4yIDI1QzQ0LjIgMTQuNDQgMzUuNTYgNS44IDI1IDUuOFoiIGZpbGw9IiNBNjI2MjYiLz4KPHBhdGggZD0iTTI1IDM3QzE4LjQgMzcgMTMgMzEuNiAxMyAyNUMxMyAxOC40IDE4LjQgMTMgMjUgMTNDMzEuNiAxMyAzNyAxOC40IDM3IDI1QzM3IDMxLjYgMzEuNiAzNyAyNSAzN1oiIGZpbGw9IiNBNjI2MjYiLz4KPC9zdmc+Cg==',
    iconSize: [30, 30],
  });

  markerIcon = firstIcon;

  let mapMarker = L.marker([35.715298, 51.404343], { icon: markerIcon }).addTo(
    map
  );

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
  }).addTo(map);

  const mapIconControl = document.querySelector('.icon-controll');
  mapIconControl.addEventListener('change', event => {
    if (iconStatus === 'FIRST_ICON') {
      markerIcon = secondIcon;
      mapMarker.setIcon(markerIcon);
      iconStatus = 'SECOND_ICON';
    } else {
      markerIcon = firstIcon;
      mapMarker.setIcon(markerIcon);
      iconStatus = 'FIRST_ICON';
    }
  });

  map.on('move', () => {
    const center = map.getSize().divideBy(2);
    const targetPoint = map.containerPointToLayerPoint(center);
    const targetLatLng = map.layerPointToLatLng(targetPoint);

    mapMarker.setLatLng(targetLatLng);

    mapView = {
      x: targetLatLng.lat,
      y: targetLatLng.lng,
    };
  });

  registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    // 2 validate (dynamic fields and static fields)
    for (let key in requestBodyCreatePost) {
      if (requestBodyCreatePost[key] === null) return;
    }
    if (
      !neighborhoodSelectInput.value.trim().length ||
      !postTitleInput.value.trim().length ||
      !postDescriptionTextarea.value.trim().length ||
      !postPriceInput.value.trim().length
    ) {
      showSwal('تمام مشخصات را پر کنید!', 'error', 'تلاش مجدد', () => {});
      return;
    }
    const formData = new FormData();
    formData.append('city', citySelectInput.value);
    formData.append('neighborhood', neighborhoodSelectInput.value);
    formData.append('title', postTitleInput.value.trim());
    formData.append('description', postDescriptionTextarea.value.trim());
    formData.append('price', postPriceInput.value.trim());
    formData.append('exchange', exchangeCheckbox.checked);
    formData.append('map', JSON.stringify(mapView));
    formData.append('categoryFields', JSON.stringify(requestBodyCreatePost));

    images.forEach(img => {
      formData.append('pics', img);
    });

    const res = await fetch(`${baseUrl}/v1/post/${categoryId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    res;

    if (res.status === 201) {
      showSwal(
        'آگهی مورد نظر ثبت و در صف انتشار است',
        'success',
        'خیلی هم عالی',
        () => {
          location.href = '/pages/userPanel/posts/preview.html';
        }
      );
    }
  });
  registerBtn.disabled = false;
});
