export interface ApiError {
  error?: {
    message: string;
    details?: unknown;
  };
  detail?: string;
}

