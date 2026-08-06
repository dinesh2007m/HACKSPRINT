/**
 * API Helpers & Standardized Error Handler
 * 
 * Maps HTTP status codes into friendly user messages and structured error objects.
 * Prevents raw Axios leak and ensures uniform response signatures across all services.
 */

export const handleApiError = (error) => {
  const status = error?.status || error?.response?.status || 500;
  const data = error?.details || error?.response?.data || {};

  let message = 'An unexpected system error occurred.';

  switch (status) {
    case 401:
      message = 'Session expired or unauthenticated. Please sign in again.';
      break;
    case 403:
      message = 'Access denied. You do not have permission for this resource.';
      break;
    case 404:
      message = 'The requested survey or portal resource was not found.';
      break;
    case 409:
      message = 'A conflict occurred. This survey code or record already exists.';
      break;
    case 422:
      message = 'Validation failure on input data. Please check required fields.';
      break;
    case 429:
      message = 'Too many requests. Please wait a moment before trying again.';
      break;
    case 500:
      message = 'Internal server error on governance microservice. Please try again later.';
      break;
    case 503:
      message = 'Service temporarily unavailable. Microservice undergoing maintenance.';
      break;
    default:
      if (!navigator.onLine) {
        message = 'Internet connection lost. Please check your network connection.';
      } else if (error?.code === 'ECONNABORTED') {
        message = 'Request timed out. Backend server took too long to respond.';
      } else if (data?.detail) {
        message = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
      } else if (data?.message) {
        message = data.message;
      }
  }

  return {
    success: false,
    status,
    message,
    details: data,
  };
};

/**
 * Standardize successful API response wrapper
 */
export const handleApiResponse = (data, message = 'Success') => {
  return {
    success: true,
    data,
    message,
  };
};
