{
  "name": "backend-api",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "koa": "^2.15.3",
    "@koa/router": "^13.1.0",
    "koa-bodyparser": "^4.4.1",
    "@koa/cors": "^5.0.0",
    "zod": "^3.23.8",
    "uuid": "^10.0.0",
    "dayjs": "^1.11.13",
    "dotenv": "^16.4.5",
    "axios": "^1.7.2"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "@types/koa": "^2.15.0",
    "@types/koa__router": "^12.0.4",
    "@types/koa-bodyparser": "^4.3.12",
    "@types/koa__cors": "^5.0.0",
    "@types/uuid": "^10.0.0",
    "@types/node": "^20.14.0",
    "ts-node-dev": "^2.0.0"
  }
}
