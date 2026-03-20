const { createProxyMiddleware } =
  require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.USER_SERVICE,
  changeOrigin: true,
  pathRewrite: {
    "^/users": "",
  },
});