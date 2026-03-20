const axios = require("axios");

module.exports = (serviceURL) => {

  return async (req, res) => {

    try {

      const path = req.originalUrl.replace(
        /^\/(users|chat|message|media|notify|presence)/,
        ""
      );

      console.log("➡️ Forward:", req.method, path);

      const isMultipart =
        req.headers["content-type"]?.includes(
          "multipart/form-data"
        );

      const response = await axios({

        method: req.method,
        url: `${serviceURL}${path}`,

        /* ✅ IMPORTANT FIX */
        data: isMultipart ? req : req.body,

        params: req.query,

        headers: {
          ...req.headers,
          host: undefined
        },

        maxBodyLength: Infinity,
        maxContentLength: Infinity
      });

      res
        .status(response.status)
        .json(response.data);

    } catch (err) {

      console.error(
        "Gateway Forward Error:",
        err.response?.data || err.message
      );

      res.status(
        err.response?.status || 500
      ).json(
        err.response?.data ||
        { message: "Service unavailable" }
      );
    }
  };
};