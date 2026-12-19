// 网站小图标接口：有真图标给真图标，抓不到给层叠书本标志（黄上深下）
// 抓图标的服务抓不到时会塞一张灰圆箭头占位图，这里拦下来换书本
const BOOK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="32,5 59,19 32,33 5,19" fill="#facc15"/><polyline points="7,31 32,45 57,31" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7,43 32,57 57,43" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function bookResponse() {
    return new Response(BOOK_SVG, {
        headers: {
            "Content-Type": "image/svg+xml",
            "Cache-Control": "public, max-age=86400"
        }
    });
}

export async function onRequest(context) {
    const url = new URL(context.request.url);
    const host = (url.searchParams.get("host") || "").toLowerCase();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return bookResponse();
    try {
        const resp = await fetch("https://icons.duckduckgo.com/ip3/" + host + ".ico");
        const type = resp.headers.get("content-type") || "";
        if (resp.ok && type.startsWith("image/")) {
            return new Response(resp.body, {
                headers: {
                    "Content-Type": type,
                    "Cache-Control": "public, max-age=604800"
                }
            });
        }
    } catch (e) {}
    return bookResponse();
}
