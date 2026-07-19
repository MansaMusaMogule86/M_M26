# Playwright

Use the internal browser worker for repeatable audits and Playwright MCP for exploratory agent sessions. Run MCP
headless and isolated for automation. Do not enable arbitrary Playwright code execution for untrusted clients.
The browser worker blocks localhost and private IP targets to reduce SSRF exposure.
