/**
 * Translate common Mongoose errors into a clean { status, message } pair.
 * Falls back to a 500 for anything unexpected.
 */
const formatMongooseError = (error) => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message);
    return { status: 400, message: messages.join(', ') };
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || { field: '' })[0];
    return { status: 409, message: `Duplicate value for ${field}` };
  }
  if (error.name === 'CastError') {
    return { status: 400, message: `Invalid ${error.path}: ${error.value}` };
  }
  return { status: 500, message: 'Server error' };
};

module.exports = { formatMongooseError };
