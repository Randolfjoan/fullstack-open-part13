# Reproduces the official autograding environment locally:
# node 22 + postgres 17, app on port 3001, official test files untouched.
FROM node:22-bookworm

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

ENV PORT=3001
ENV SECRET=test_secret

CMD ["bash", "run-verifier.sh"]
