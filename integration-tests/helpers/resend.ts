import http from "http";
import type { AddressInfo } from "net";

export type ResendRequest = {
  headers: http.IncomingHttpHeaders;
  body: Record<string, any>;
};

// A stand-in for Resend's POST /emails: records each request and answers with an email id,
// or with a 422 when the recipient is "invalid@test.com".
export const startResendMock = async (port: number) => {
  const requests: ResendRequest[] = [];

  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      const body = JSON.parse(raw || "{}");
      requests.push({ headers: req.headers, body });

      const invalid = body.to?.includes("invalid@test.com");
      res.writeHead(invalid ? 422 : 200, {
        "Content-Type": "application/json",
      });
      res.end(
        JSON.stringify(
          invalid
            ? { statusCode: 422, message: "Invalid `to` field" }
            : { id: `email_${requests.length}` },
        ),
      );
    });
  });

  await new Promise<void>((resolve) => server.listen(port, resolve));

  return {
    port: (server.address() as AddressInfo).port,
    requests,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};
