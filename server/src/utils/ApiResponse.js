class ApiResponse {
  /**
   * @param {string} [message="Request successful"] - Human-readable response message
   * @param {*} [data=null] - Response payload
   * @param {Object|null} [meta=null] - Optional metadata (e.g., pagination info)
   */
  constructor(message = "Request successful", data = null, meta = null) {
    this.success = true;
    this.message = message;
    this.data = data;
    this.meta = meta;
  }
}

module.exports = ApiResponse;
