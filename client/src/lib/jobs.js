// Preserve the existing backend envelope; reject HTML/legacy error payloads explicitly.
export function readJobsResponse(data) {
  if (!data || data.success !== true) throw new Error(typeof data?.message === 'string' ? data.message : 'The jobs API returned an invalid response. Check the configured backend URL.');
  if (!Array.isArray(data.jobs)) throw new Error('The jobs API response is missing its jobs array. Check frontend/backend compatibility.');
  return data.jobs;
}

// Share in-flight reads, including React StrictMode setup and rapid Retry clicks.
export function createJobsLoader(client, url) {
  let pending;
  return () => {
    if (!pending) pending = client.get(url).then(({ data }) => readJobsResponse(data)).finally(() => { pending = undefined; });
    return pending;
  };
}
