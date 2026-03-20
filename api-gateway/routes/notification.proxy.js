const { createProxyMiddleware } =
  require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.NOTIFICATION_SERVICE,
  changeOrigin: true,
  pathRewrite: {
    "^/notify": "",
  },
});