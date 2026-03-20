const { createProxyMiddleware } =
  require("http-proxy-middleware");

console.log("✅ AUTH PROXY LOADED");

module.exports = createProxyMiddleware({
  target: "http://auth-service:5001",
  changeOrigin: true,

  pathRewrite: {
    "^/auth": "/auth",   // ⭐ CRITICAL FIX
  },

  logLevel: "debug",
});