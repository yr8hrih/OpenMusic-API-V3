const ClientError = require('../../exception/ClientError');

class AuthenticationsHandler {
  constructor(authService, usersService, tokenManager, validator) {
    this._authService = authService;
    this._usersService = usersService;
    this._tokenManager = tokenManager;
    this._validator = validator;

    this.postAuthHandler = this.postAuthHandler.bind(this);
    this.putAuthHandler = this.putAuthHandler.bind(this);
    this.deleteAuthHandler = this.deleteAuthHandler.bind(this);
  }

  async postAuthHandler(request, h) {
    this._validator.validateAuthPayload(request.payload);
    const { username, password } = request.payload;

    try {
      // dapatkan data user (id, password hashed)
      const user = await this._usersService.getPasswordByUsername(username);
      const bcrypt = require('bcrypt');
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return h.response({ status: 'fail', message: 'username atau password salah' }).code(401);
      }

      const accessToken = this._tokenManager.generateAccessToken({ userId: user.id });
      const refreshToken = this._tokenManager.generateRefreshToken({ userId: user.id });

      await this._authService.addToken(refreshToken, user.id);

      const response = h.response({ status: 'success', data: { accessToken, refreshToken } });
      response.code(201);
      return response;
    } catch (error) {
      // tangani user not found -> response 401, bukan 500
      if (error.message === 'USER_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'username atau password salah' }).code(401);
      }

      // tangani validasi client error dari validator
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode);
      }

      // biarkan onPreResponse menangani server error lainnya
      throw error;
    }
  }

  async putAuthHandler(request, h) {
    this._validator.validateRefreshTokenPayload(request.payload);
    const { refreshToken } = request.payload;
    try {
      const payload = this._tokenManager.verifyRefreshToken(refreshToken);
      await this._authService.verifyToken(refreshToken);
      const accessToken = this._tokenManager.generateAccessToken({ userId: payload.userId });
      return { status: 'success', data: { accessToken } };
    } catch (err) {
      return h.response({ status: 'fail', message: 'refresh token tidak valid' }).code(400);
    }
  }

  async deleteAuthHandler(request, h) {
    this._validator.validateRefreshTokenPayload(request.payload);
    const { refreshToken } = request.payload;
    try {
      await this._authService.verifyToken(refreshToken);
      await this._authService.deleteToken(refreshToken);
      return { status: 'success', message: 'logout berhasil' };
    } catch (err) {
      return h.response({ status: 'fail', message: 'refresh token tidak valid' }).code(400);
    }
  }
}

module.exports = AuthenticationsHandler;