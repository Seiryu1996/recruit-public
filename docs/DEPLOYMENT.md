# Public Site Deployment Guide

The public careers site consumes the Admin API using an API key. Environment variables:

```env
ADMIN_API_BASE_URL=https://admin-console.example.com
ADMIN_API_KEY=replace-with-admin-api-key
```

## Local development

```bash
npm install
npm run dev
# or docker compose up --build
```

## Fetching the Admin API

Requests include an `x-api-key` header. Ensure the value matches the Admin console's `ADMIN_API_KEY`.

## CI/CD

- `.github/workflows/ci.yml` – installs dependencies, runs lint/build.
- `.github/workflows/deploy.yml` – runs e2e smoke tests, builds a container, pushes to Artifact Registry, deploys to Cloud Run.

### Required GitHub Secrets

| Secret              | Purpose                                  |
|---------------------|------------------------------------------|
| `ADMIN_API_BASE_URL`| URL of the Admin API endpoint            |
| `ADMIN_API_KEY`     | API key to authenticate requests         |
| `GCP_PROJECT_ID`    | Target GCP project ID                    |
| `GCP_SA_KEY`        | Service account JSON                     |
| `GAR_REPOSITORY`    | Artifact Registry repo                   |
| `CLOUD_RUN_SERVICE` | Cloud Run service name                   |
| `CLOUD_RUN_REGION`  | Cloud Run region                         |

### Manual Cloud Run Deploy

```bash
npm install
npm run build

docker build -t asia-docker.pkg.dev/<project>/mogen-public/web:manual .
docker push asia-docker.pkg.dev/<project>/mogen-public/web:manual

gcloud run deploy public-site \
  --image asia-docker.pkg.dev/<project>/mogen-public/web:manual \
  --region asia-northeast1 \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars ADMIN_API_BASE_URL=$ADMIN_API_BASE_URL,ADMIN_API_KEY=$ADMIN_API_KEY
```
