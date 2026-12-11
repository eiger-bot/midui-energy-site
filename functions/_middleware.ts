export const onRequest: PagesFunction = (context) => {
  const { request } = context;
  const url = new URL(request.url);

  if (url.hostname === 'midui-energy.com' && (request.method === 'GET' || request.method === 'HEAD')) {
    return new Response(null, {
      status: 301,
      headers: {
        Location: `https://www.midui-energy.com${url.pathname}${url.search}`,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  return context.next();
};
