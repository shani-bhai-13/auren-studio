/** Enforces administrator-only actions after the session authentication middleware. */
export function requireAdmin(req, res, next) {
  if (req.admin?.role !== 'admin') {
    return res.status(403).json({
      message: 'Administrator access is required.',
      code: 'FORBIDDEN',
    })
  }
  return next()
}
