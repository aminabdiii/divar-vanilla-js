# Divar Vanilla JS

Set `DIVAR_API_URL` in your local `.env` file, then build and serve the frontend:

```sh
cp .env.example .env
python3 build.py
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/. Rebuild after changing `.env`. The API URL is included in the JavaScript served to browsers. Publish the contents of `dist/` when deploying to a static host.
