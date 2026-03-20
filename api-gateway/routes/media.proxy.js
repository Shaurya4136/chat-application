const { createProxyMiddleware } =
  require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.MEDIA_SERVICE,
  changeOrigin: true,
  pathRewrite: {
    "^/media": "",
  },
});