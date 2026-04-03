export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data?: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: unknown;
}

export const apiSuccess = <T>(message: string, data?: T): ApiSuccessResponse<T> => ({
  success: true,
  message,
  data,
});

export const apiErrorResponse = (message: string, errors?: unknown): ApiErrorResponse => ({
  success: false,
  message,
  errors,
});