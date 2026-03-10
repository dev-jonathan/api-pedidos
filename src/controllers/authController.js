const authService = require('../services/authService');
const { loginBodySchema } = require('../schemas/auth');

async function login(req, res, next) {
  try {
    const parsed = loginBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
    }
    const { username, password } = parsed.data;
    const result = await authService.login(username, password);
    if (!result) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    return res.status(200).json({ token: result.token });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
};
