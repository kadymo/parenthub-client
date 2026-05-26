FROM node:22-alpine AS development-dependencies-env
COPY . /app
WORKDIR /app
RUN npm ci --ignore-scripts

FROM node:22-alpine AS production-dependencies-env
COPY ./package.json package-lock.json /app/
WORKDIR /app

RUN npm ci --only=production --ignore-scripts
FROM node:22-alpine AS build-env
COPY . /app/

ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_CALLBACK_URL
ARG VITE_AUTH0_AUDIENCE
ARG VITE_API_URL

ARG VITE_FEATURE_MARKETPLACE_VIDEO
ARG VITE_FEATURE_MARKETPLACE_IMAGE
ARG VITE_FEATURE_MARKETPLACE_CREATE

ENV VITE_AUTH0_DOMAIN=$VITE_AUTH0_DOMAIN
ENV VITE_AUTH0_CLIENT_ID=$VITE_AUTH0_CLIENT_ID
ENV VITE_AUTH0_CALLBACK_URL=$VITE_AUTH0_CALLBACK_URL
ENV VITE_AUTH0_AUDIENCE=$VITE_AUTH0_AUDIENCE
ENV VITE_API_URL=$VITE_API_URL

ENV VITE_FEATURE_MARKETPLACE_VIDEO=$VITE_FEATURE_MARKETPLACE_VIDEO
ENV VITE_FEATURE_MARKETPLACE_IMAGE=$VITE_FEATURE_MARKETPLACE_IMAGE
ENV VITE_FEATURE_MARKETPLACE_CREATE=$VITE_FEATURE_MARKETPLACE_CREATE

COPY --from=development-dependencies-env /app/node_modules /app/node_modules
WORKDIR /app
RUN npm run build

FROM node:22-alpine
COPY ./package.json package-lock.json /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
WORKDIR /app
CMD ["npm", "run", "start"]
