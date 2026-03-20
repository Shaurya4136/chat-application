const Redis = require("ioredis");

const pub = new Redis({
  host: "redis",
  port: 6379
});

const sub = new Redis({
  host: "redis",
  port: 6379
});

module.exports = { pub, sub };