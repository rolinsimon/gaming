ARG HACKSAW_DEV_IMAGE=hacksawgaming/hacksaw-dev:4.3.7-1

FROM ${HACKSAW_DEV_IMAGE}

ARG DEBIAN_FRONTEND=noninteractive

ENV LANG=C.UTF-8
ENV LC_ALL=C.UTF-8

USER root

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    awscli \
    ca-certificates \
    ffmpeg \
    vim \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*
