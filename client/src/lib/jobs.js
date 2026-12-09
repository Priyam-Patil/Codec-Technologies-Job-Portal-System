// Preserve the existing backend envelope; reject HTML/legacy error payloads explicitly.
export function readJobsResponse(data) {
  if (!data || data.success !== true) throw new Error(typeof data?.message === 'string' ? data.message : 'The jobs API returned an invalid response. Check the configured backend URL.');
  if (!Array.isArray(data.jobs)) throw new Error('The jobs API response is missing its jobs array. Check frontend/backend compatibility.');
  return data.jobs;
}

// Share in-flight reads, including React StrictMode setup and rapid Retry clicks.
export function createJobsLoader(client, url, {
  maxAttempts = 5, wait = ms => new Promise(resolve => setTimeout(resolve, ms)),
  isOnline = () => typeof navigator === 'undefined' || navigator.onLine !== false,
  onRetry = () => {},
} = {}) {
  let pending;
  async function read() {
    for (let attempt = 1; ; attempt++) {
      try { return readJobsResponse((await client.get(url)).data); }
      catch (error) {
        const transient = error.response
          ? [408, 500, 502, 503, 504].includes(error.response.status)
          : ['ECONNABORTED', 'ETIMEDOUT', 'ERR_NETWORK', 'ECONNRESET', 'ECONNREFUSED', 'EAI_AGAIN'].includes(error.code);
        if (!transient || !isOnline() || attempt >= maxAttempts) throw error;
        const delayMs = 1000 * 2 ** (attempt - 1);
        onRetry({ attempt: attempt + 1, maxAttempts, delayMs });
        await wait(delayMs);
      }
    }
  }
  return () => {
    if (!pending) pending = read().finally(() => { pending = undefined; });
    return pending;
  };
}
