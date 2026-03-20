const { createProxyMiddleware } =
  require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.PRESENCE_SERVICE,
  changeOrigin: true,
  pathRewrite: {
    "^/presence": "",
  },
});