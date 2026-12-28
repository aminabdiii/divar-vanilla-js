# Divar Vanilla JS

Set `DIVAR_API_URL` in your local `.env` file, then build and serve the frontend:

```sh
cp .env.example .env
python3 build.py
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/. Rebuild after changing `.env`. The API URL is included in the JavaScript served to browsers. Publish the contents of `dist/` when deploying to a static host.

## About the developer

[Amin Abdi](https://aminabdi.vercel.app) · Software Engineer

I built this classifieds frontend with vanilla JavaScript, using the REST API to search listings, filter by category, and post ads.

[GitHub](https://github.com/aminabdiii) · [LinkedIn](https://www.linkedin.com/in/amin-abdi-340273349/) · [Telegram](https://t.me/AminAP9) · [Instagram](https://www.instagram.com/aminabdi.work/) · [Email](mailto:aminabdiii2006@gmail.com) · [Contact](https://aminabdi.vercel.app#contact)
