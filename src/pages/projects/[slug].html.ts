// the old single-file case study addresses, like /projects/streamix.html.
// github pages cannot send real redirects, so each one is a tiny page that forwards
// to the project page at once, and tells search engines where the page lives now.
import type { APIRoute, GetStaticPaths } from 'astro';
import { projects } from '@/data/projects';

export const getStaticPaths: GetStaticPaths = () => projects.map((project) => ({ params: { slug: project.slug } }));

export const GET: APIRoute = ({ params, site }) => {
  // the forward stays on the same host, so it also works on a local preview; the canonical link is the public address
  const path = `/projects/${params['slug']}/`;
  const canonical = new URL(path, site).href;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${canonical}">
<meta http-equiv="refresh" content="0; url=${path}">
</head>
<body><p>This page has moved to <a href="${path}">${canonical}</a>.</p></body>
</html>
`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};
