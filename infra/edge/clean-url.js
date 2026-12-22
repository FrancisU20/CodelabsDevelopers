const CANONICAL_HOST = "__CANONICAL_HOST__";

const readQuery = (parameters) => {
  const pairs = Object.keys(parameters).map((name) => `${name}=${parameters[name].value}`);
  return pairs.length === 0 ? "" : `?${pairs.join("&")}`;
};

const trimPath = (uri) => (uri === "/" ? uri : `/${uri.replace(/^\/+|\/+$/g, "")}`);

const findFile = (path) => {
  if (path === "/") return "/index.html";
  return path.split("/").pop().includes(".") ? path : `${path}.html`;
};

function handler(event) {
  const request = event.request;
  const path = trimPath(request.uri);
  if (request.headers.host.value !== CANONICAL_HOST || path !== request.uri) {
    const location = `https://${CANONICAL_HOST}${path}${readQuery(request.querystring)}`;
    return { statusCode: 301, statusDescription: "Moved Permanently", headers: { location: { value: location } } };
  }
  request.uri = findFile(path);
  return request;
}
