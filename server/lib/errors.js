// Lỗi có chủ đích: người dùng được phép đọc message này.
// Mọi lỗi khác đều trả về "Lỗi hệ thống!" để không lộ chi tiết bên trong.
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const badRequest = (message, code = 'BAD_REQUEST') => new ApiError(400, code, message);
export const unauthorized = (message, code = 'UNAUTHENTICATED') => new ApiError(401, code, message);
export const forbidden = (message, code = 'FORBIDDEN') => new ApiError(403, code, message);
export const notFound = (message, code = 'NOT_FOUND') => new ApiError(404, code, message);
export const conflict = (message, code = 'CONFLICT') => new ApiError(409, code, message);

export function notFoundHandler(req, res) {
  res.status(404).json({ code: 'NOT_FOUND', message: 'Không tìm thấy đường dẫn này.' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ code: err.code, message: err.message });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ code: 'TOO_LARGE', message: 'Dữ liệu gửi lên quá lớn.' });
  }
  if (err.type === 'entity.parse.failed' || err.type === 'encoding.unsupported') {
    return res.status(400).json({ code: 'BAD_REQUEST', message: 'Dữ liệu gửi lên không đúng định dạng.' });
  }

  // Chi tiết chỉ ghi vào log của server
  console.error(`${req.method} ${req.path}:`, err);
  return res.status(500).json({ code: 'SERVER_ERROR', message: 'Lỗi hệ thống!' });
}
