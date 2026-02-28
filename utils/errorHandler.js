// Format MongoDB validation errors
exports.formatValidationError = (err) => {
  const errors = Object.values(err.errors).map(val => val.message);
  return {
    success: false,
    message: 'Validation Error',
    error: errors[0]
  };
};

// Format MongoDB duplicate key errors
exports.formatDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return {
    success: false,
    message: `Duplicate field value: ${err.keyValue[field]}. Please use another value for ${field}`
  };
};

// Format MongoDB cast errors
exports.formatCastError = (err) => {
  return {
    success: false,
    message: `Invalid ${err.path}: ${err.value}`
  };
};

// Handle async errors
exports.asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};