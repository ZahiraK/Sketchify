export function isBackendUnavailableError(error) {
  if (!error) return false;

  const code = error.code;
  const message = String(error.message || '').toLowerCase();

  return (
    code === 'ERR_NETWORK' ||
    code === 'ECONNREFUSED' ||
    message.includes('network error') ||
    message.includes('connection refused')
  );
}

export function backendUnavailableMessage() {
  return 'Cannot reach the API server. Start the backend with: cd backend && php artisan serve';
}
