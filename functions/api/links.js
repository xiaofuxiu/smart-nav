// 自定义链接接口：读公开，写必须带管理员密码（小云朵保险柜 ADMIN_PWD）
function checkPwd(request, env) {
    const expected = env.ADMIN_PWD || "";
    const given = request.headers.get("x-admin-pwd") || "";
    return expected.length > 0 && given.length === expected.length && given === expected;
}
export async function onRequest(context) {
    const { request, env } = context;
    if (request.method === "GET") {
        const data = await env.NAV_DB.get("custom_links");
        return new Response(data || "[]", { headers: { "Content-Type": "application/json" } });
    }
    if (request.method === "POST") {
        if (!checkPwd(request, env)) {
            return new Response(JSON.stringify({ success: false, error: "unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
        }
        try {
            const body = await request.text();
            await env.NAV_DB.put("custom_links", body);
            return new Response(JSON.stringify({ success: true, message: "保存成功" }), { headers: { "Content-Type": "application/json" } });
        } catch (error) {
            return new Response(JSON.stringify({ success: false, message: "保存失败" }), { status: 500 });
        }
    }
    return new Response("Method not allowed", { status: 405 });
}
