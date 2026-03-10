class Result {
  constructor(isSuccess, error, value, code) {
    this.isSuccess = isSuccess;
    this.isFailure = !isSuccess;
    this.error = error;
    this._value = value;
    this.code = code || (isSuccess ? 200 : 400);
  }

  getValue() {
    if (!this.isSuccess) {
      throw new Error('Cannot get value from failure result');
    }
    return this._value;
  }

  static ok(value, code = 200) {
    return new Result(true, null, value, code);
  }

  static fail(error, code = 400) {
    return new Result(false, error, null, code);
  }
}

module.exports = Result;
