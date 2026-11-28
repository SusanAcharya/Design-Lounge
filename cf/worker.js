// The Worker behind the site. Files in dist/ are served before this runs, except the paths in run_worker_first:
// /api/mcp and /mcp, the hosted MCP (cf/mcp.js), and /api/check, the site check (cf/check.js).
import { handleMcp } from './mcp.js';
import { handleCheck } from './check.js';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/mcp' || pathname === '/mcp') return handleMcp(request, env, ctx);
    if (pathname === '/api/check' || pathname.startsWith('/api/check/')) return handleCheck(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
};
