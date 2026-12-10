const html = "<!doctype html>\n<html lang=\"zh-CN\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Cloudflare Workers 部署示例</title>\n<style>\n* { box-sizing: border-box; }\nbody { margin: 0; min-height: 100vh; color: #f5f0e8; background: #191714; font: 1rem/1.6 system-ui, sans-serif; }\nmain { width: min(100% - 3rem, 66rem); margin: auto; padding: clamp(3rem, 12vh, 9rem) 0; }\nsmall { color: #ffae75; font: .9rem ui-monospace, monospace; }\nh1 { margin: 1rem 0; font-size: clamp(2.7rem, 7vw, 5.2rem); line-height: 1.12; letter-spacing: -.04em; }\np { color: #c9c1b6; }\na { color: #ffae75; text-underline-offset: .25em; }\n.route { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1px; margin: 3rem 0 1.5rem; border: 1px solid #50483f; background: #50483f; }\nsection { padding: 1.5rem; background: #24211c; }\nh2 { margin: 0; font-size: 1.3rem; }\nsection p { margin-bottom: 0; }\n</style>\n</head>\n<body>\n<main>\n<small>GitHub → Cloudflare Workers</small>\n<h1>从代码到网站</h1>\n<p>一个由 Cloudflare Workers 托管的静态网站示例。</p>\n<div class=\"route\">\n<section><h2>GitHub</h2><p>可以连接 GitHub 仓库来管理版本并触发部署。</p></section>\n<section><h2>Cloudflare Workers</h2><p>通过 HTTPS 提供静态页面。</p></section>\n</div>\n<a href=\"https://developers.cloudflare.com/workers/\">查看 Cloudflare Workers 文档</a>\n</main>\n</body>\n</html>\n";

export default {
  async fetch(request) {
    if (new URL(request.url).pathname !== "/") {
      return new Response("Not found", { status: 404 });
    }
    return new Response(request.method === "HEAD" ? null : html, {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  },
};
