
FROM node:22-bookworm-slim

ENV NODE_ENV=production
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV HOME=/tmp

WORKDIR /app

# Install the existing server dependencies.
COPY package.json package-lock.json ./

RUN npm ci --omit=dev

# Install the Chromium version matching the installed Playwright package.
RUN npx playwright install --with-deps chromium

# Create a non-root account.
RUN groupadd --system scanner \
    && useradd --system --gid scanner --create-home scanner \
    && chown -R scanner:scanner /app /ms-playwright

# Copy only the scanner code and worker entry point.
COPY --chown=scanner:scanner services/scanner ./services/scanner
COPY --chown=scanner:scanner scanner-worker.js ./scanner-worker.js

USER scanner

EXPOSE 5100

CMD ["node", "scanner-worker.js"]
