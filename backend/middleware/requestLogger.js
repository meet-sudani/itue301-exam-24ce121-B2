/**
 * Global request logger middleware.
 * Uses res.on('finish') to record the final HTTP status code and response time.
 */
const requestLogger = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(2)} ms`
    );
  });

  next();
};

module.exports = requestLogger;
