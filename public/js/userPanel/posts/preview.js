import { baseUrl } from '../../../../utils/shared.js';
import { getToken, getUrlParam, showSwal } from '../../../../utils/utils.js';

window.addEventListener('load', async function () {
  //! <preview-variables>
  const postTitle = document.querySelector('#post-title');
  const postLocation = document.querySelector('#post-location');
  const postInfosList = document.querySelector('#post-infos-list');
  const postDescription = document.querySelector('#post-description');
  //! </preview-variables>

  //! <editpage-variebles>
  const categoryTitle = document.querySelector('#category-title');
  const iconControl = document.querySelector('.icon-controll');
  const postImages = document.querySelector('#post-images');
  const postTitleInput = document.querySelector('#post-title-input');
  const postDescriptionInput = document.querySelector(
    '#post-description-input'
  );
  const uploader = document.querySelector('#uploader');
  //! </editpage-variebles>
  const editForm = document.querySelector('#pills-edit');
  const submitChanges = document.querySelector('#submit-changes');
  const deleteBtn = document.querySelector('.delete-btn');

  const token = getToken();

  const postID = getUrlParam('id');
  if (!postID) return;

  const res = await fetch(`${baseUrl}/v1/user/posts`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const response = await res.json();
  const posts = response.data.posts;

  const userPost = posts.find(post => post._id === postID);
  console.log(userPost);

  postTitle.innerHTML = userPost.title;
  postLocation.innerHTML = `در ${userPost.city.name}, ${userPost.neighborhood.name}`;
  userPost.dynamicFields.forEach(field => {
    postInfosList.insertAdjacentHTML(
      'beforeend',
      `
      <li class="post__info-item">
        <span>${field.name}:</span>
        <span>${field.data}</span>
      </li>
      `
    );
  });

  postDescription.innerHTML = userPost.description;

  //! handle MAP ====================================================================
  let iconStatus = 'FIRST_ICON';
  let mapView = { x: 35.715298, y: 51.404343 };
  let markerIcon = null;
  let map = L.map('edit-map').setView([35.715298, 51.404343], 13);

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

  iconControl.addEventListener('change', () => {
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

  categoryTitle.innerHTML = userPost.title;

  userPost.pics.forEach(pic => {
    console.log(pic);
    postImages.insertAdjacentHTML(
      'beforeend',
      `
      <div class="image-box">
        <div>
          <i class="bi bi-trash"></i>
        </div>
        <img src="${baseUrl}/${pic.path}" alt="post-image" />
      </div>
      `
    );
  });

  postTitleInput.value = userPost.title;
  postDescriptionInput.value = userPost.description;

  editForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const formData = new FormData();
    formData.append('title', postTitleInput.value.trim());
    formData.append('description', postDescriptionInput.value.trim());
    formData.append('map', JSON.stringify(mapView));

    console.log(postTitleInput.value.trim());
    console.log(postDescriptionInput.value.trim());
    console.log(mapView);

    const resPutPost = await fetch(`${baseUrl}/v1/post/${userPost._id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    const responsePutPost = await resPutPost.json();

    if (resPutPost.status === 200) {
      showSwal('تغییرات با موفقیت اعمال شدند', 'success', 'اوکی', () => {});
    }
  });

  submitChanges.disabled = false;

  deleteBtn.addEventListener('click', async function () {
    showSwal(
      'آیا از حذف این آگهی خود اطمینان دارید؟',
      'warning',
      ['خیر', 'بله'],
      async result => {
        if (result) {
          const res = await fetch(`${baseUrl}/v1/post/${userPost._id}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const response = await res.json();
          console.log(res);
          if (res.status === 200) {
            showSwal('با موفقیت حذف شد', 'success', 'اوکی', () => {
              location.href = '/pages/userPanel/posts.html';
            });
          }
        }
      }
    );
  });
});
