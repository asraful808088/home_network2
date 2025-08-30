const baseUrl = `${window.location.protocol}//${window.location.hostname}:9102`;

export const server = {
    server_api:baseUrl,
    ws_server_api:baseUrl.replaceAll("http://","ws://"),
    static_file:"file/secure/image/msg_box"
}