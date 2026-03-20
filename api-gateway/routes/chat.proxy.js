const { createProxyMiddleware } =
  require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.CHAT_SERVICE,
  changeOrigin: true,

  pathRewrite: {
    "^/chat": "",
  },

  logLevel: "debug",
});