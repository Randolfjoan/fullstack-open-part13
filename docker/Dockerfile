# Reproduces the official autograding environment locally:
# node 22 + postgres 17, app on port 3001, official test files untouched.
FROM node:22-bookworm-slim

WORKDIR /app

ENV NPM_CONFIG_LOGLEVEL=warn \
    NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

ENV PORT=3001

EXPOSE 3001

CMD ["bash", "run-verifier.sh"]
