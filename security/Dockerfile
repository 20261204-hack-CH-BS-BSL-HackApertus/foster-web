# Build context: security/. Run with the repository mounted read-only at /source.
FROM ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f AS scanner
FROM ubuntu:24.04@sha256:168a88cc61bdd95c8f871e3903d4e0a525e340c2b28a70dadd6d1503ecc7c391
RUN apt-get -qq update && apt-get -qq install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*
COPY --from=scanner /usr/bin/gitleaks /usr/local/bin/gitleaks
COPY scan-secrets /usr/local/bin/scan-secrets
WORKDIR /source
ENV GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=safe.directory GIT_CONFIG_VALUE_0=/source
ENTRYPOINT ["/usr/local/bin/scan-secrets"]
CMD ["history"]
