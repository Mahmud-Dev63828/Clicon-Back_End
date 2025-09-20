const developmentError = (error, res) => {
  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json({
    message: error.message,
    status: error.status,
    statusCode: error.statusCode,
    isOperationalError: error.isOperationalError,
    data: error.data,
    errorTraceTrack: error.stack,
  });
};

const productionError = (error, res) => {
     const statusCode = error.statusCode || 500;
  if (error.isOperationalError) {
    return res.status(statusCode).json({
      message: error.message,
      status: error.status,
    });
  } else {
    return res.status(statusCode).json({
      message: 'server failed , try again',

    });
  }
};

exports.globalErrorHandler = (error, req, res, next) => {
  if (process.env.NODE_ENV == "development") {
    developmentError(error, res);
  }else{
    productionError(error, res)
  }
};
