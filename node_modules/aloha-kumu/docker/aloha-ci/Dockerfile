FROM node:24-bookworm-slim

ENV BUN_INSTALL=/usr/local/bun
ENV PATH="${BUN_INSTALL}/bin:${PATH}"

SHELL ["/bin/bash", "-o", "pipefail", "-c"]

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    bash \
    ca-certificates \
    curl \
    git \
    gnupg \
    jq \
    libopengl0 \
    openssh-client \
    unzip \
  && install -m 0755 -d /etc/apt/keyrings \
  && curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc \
  && chmod a+r /etc/apt/keyrings/docker.asc \
  && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian bookworm stable" > /etc/apt/sources.list.d/docker.list \
  && apt-get update \
  && apt-get install -y --no-install-recommends \
    docker-buildx-plugin \
    docker-ce-cli \
    docker-compose-plugin \
  && curl -fsSL https://bun.sh/install | bash \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

COPY bin/aloha-increment-version /usr/local/bin/aloha-increment-version

RUN chmod +x /usr/local/bin/aloha-increment-version \
  && node --version \
  && bun --version \
  && docker --version \
  && git --version \
  && jq --version \
  && aloha-increment-version --help
