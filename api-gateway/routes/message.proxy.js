const { createProxyMiddleware } =
  require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.MESSAGE_SERVICE,
  changeOrigin: true,

  pathRewrite: {
    "^/message": "",
  },

  logLevel: "debug",
});