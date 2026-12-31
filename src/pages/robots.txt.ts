import type { APIRoute } from "astro";

// 私有站点：只允许本人或知道域名的人访问，不希望被任何爬虫抓取或收录。
// 注意：Disallow 只是"请勿抓取"，真正阻止收录靠页面里的 noindex；两者同时上才稳妥。
const robotsTxt = `
User-agent: *
Disallow: /

User-agent: Googlebot
Disallow: /

User-agent: Bingbot
Disallow: /

User-agent: Baiduspider
Disallow: /
`.trim();

export const GET: APIRoute = () => {
	return new Response(robotsTxt, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"X-Robots-Tag": "noindex, nofollow",
			"Cache-Control": "public, max-age=0, must-revalidate",
		},
	});
};
