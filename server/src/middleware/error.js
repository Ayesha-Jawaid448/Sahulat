export const notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  if (err.name === 'CastError') status = 404;
  else if (err.name === 'ValidationError' || err.name === 'MulterError' || err.message?.startsWith('Only PDF')) status = 400;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong on our side' : err.message });
};
