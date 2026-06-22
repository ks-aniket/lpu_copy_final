function errorHandler(error, request, response, next) {
  const status = error.status || 500;
  const message = error.message || 'Unexpected server error.';

  if (response.headersSent) {
    return next(error);
  }

  return response.status(status).json({
    message,
  });
}

module.exports = errorHandler;