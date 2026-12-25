
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return 'Terjadi kesalahan yang tidak diketahui.';
}

export function handleError(
  error: unknown,
  context: string = 'Aplikasi'
): string {
  const message = getErrorMessage(error);

  console.error(`[${context}]`, message);

  return message;
}

export function isNetworkError(error: unknown): boolean {
  const message = getErrorMessage(error).toLowerCase();

  return (
    message.includes('network') ||
    message.includes('internet') ||
    message.includes('fetch') ||
    message.includes('connection') ||
    message.includes('timeout')
  );
}
