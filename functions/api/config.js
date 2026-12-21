// 全局配置接口：读公开（不带密码），写必须带管理员密码（小云朵保险柜 ADMIN_PWD）
function checkPwd(request, env) {
    const expected = env.ADMIN_PWD || "";
    const given = request.headers.get("x-admin-pwd") || "";
    return expected.length > 0 && given.length === expected.length && given === expected;
}
export async function onRequest(context) {
    const { request, env } = context;
    if (request.method === "GET") {
        const data = await env.NAV_DB.get("site_config");
        let obj = {};
        try { obj = JSON.parse(data || "{}"); } catch (e) { obj = {}; }
        delete obj.adminPwd;
        return new Response(JSON.stringify(obj), { headers: { "Content-Type": "application/json" } });
    }
    if (request.method === "POST") {
        if (!checkPwd(request, env)) {
            return new Response(JSON.stringify({ success: false, error: "unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
        }
        try {
            const body = await request.text();
            let obj = null;
            try { obj = JSON.parse(body); } catch (e) { }
            if (obj && obj.__verify === true) {
                return new Response(JSON.stringify({ success: true, verify: true }), { headers: { "Content-Type": "application/json" } });
            }
            if (obj) { delete obj.adminPwd; await env.NAV_DB.put("site_config", JSON.stringify(obj)); }
            else { await env.NAV_DB.put("site_config", body); }
            return new Response(JSON.stringify({ success: true }), { headers: { "Content-Type": "application/json" } });
        } catch (error) {
            return new Response(JSON.stringify({ success: false }), { status: 500 });
        }
    }
    return new Response("Method not allowed", { status: 405 });
}
