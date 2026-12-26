## Ascella Subscription Page

Learn more about Remnawave [here](https://remna.st/).

### API token permissions

Remnawave Panel v3 limits API tokens by scope. Create the token for `REMNAWAVE_API_TOKEN` with these scopes:

```json
[
  "users:by-id",
  "users:by-username",
  "users:resolve",
  "subscriptions:subpage-config",
  "subscription-settings:read",
  "system:metadata",
  "subscription-page-configs:read",
  "metadata:get-user"
]
```

`subscription-settings:read` is needed for the [blocked device message](#blocking-devices). Without it blocked devices get a plain `403`.

### Merging linked subscriptions

Linked subscriptions are defined in the user's metadata (`linked_subs`). Their proxies/hosts are merged into the main subscription depending on its format.

| Variable | Default | Description |
| --- | --- | --- |
| `MERGE_MIHOMO` | `false` | Merge linked subscriptions into Mihomo/Clash (YAML) configs — injects into the `proxies` array and inline `proxy-providers` payloads. |
| `MERGE_MIHOMO_PROXY_GROUPS` | `false` | Also append merged proxy names into `proxy-groups` (requires `MERGE_MIHOMO=true`). |
| `MERGE_BASE64` | `false` | Merge linked subscriptions for base64-encoded proxy lists. |
| `MERGE_XRAY_HOSTS` | `false` | Merge full host configs from linked subscriptions into the Xray JSON array. |
| `MERGE_XRAY_OUTBOUNDS` | `false` | Inject outbounds from linked subscriptions into each config of the Xray JSON array (deduplicated by tag). |
| `MERGE_HOSTS_POSITION` | `end` | Where to insert merged linked hosts: `start`, `upper_middle`, `middle` or `end`. |
| `MERGE_EXCLUDE` | — | Comma-separated `shortUuid:hwid` pairs that never get linked subscriptions merged in, in any format. The HWID is taken from the `x-hwid` request header; the subscription itself is served as usual. |

### Blocking devices

Devices listed in the user's metadata (`blocked_hwids`) get a stub subscription with your message, or `403 Forbidden` if no message is set. Entries are HWID strings or objects with a `hwid` field:

```json
{ "blocked_hwids": ["0123456789abcdef", { "hwid": "fedcba9876543210" }] }
```

The HWID is taken from the `x-hwid` request header and compared case-insensitively. Requests without the header are not blocked, and if the metadata cannot be loaded the subscription is served as usual. To only skip merging for a device, use `MERGE_EXCLUDE`.

Set the message in the Remnawave Panel as a custom response header in the subscription settings. Each `|`-separated part becomes a fake host that replaces the real ones, and the whole text is also sent as the Happ `announce` (Happ shows up to 200 characters):

```
x-blocked-hosts: rwEncodeBase64:🚫 Device is blocked|Get your own subscription: @your_bot
```

- Keep the `rwEncodeBase64:` prefix (or pass a ready `base64:...` value) for non-ASCII text: the panel sends custom headers with every subscription, and raw non-ASCII characters are not valid there. This page removes the header from regular responses, so update the page before adding it.
- Only the global subscription settings are read: External Squad header overrides and `{{...}}` variables are not applied.
- Mihomo/Clash clients cannot read the stub and show an update error.

### Display tweaks

| Variable | Default | Description |
| --- | --- | --- |
| `OVERRIDE_FINGERPRINT_PER_OS` | `false` | Override the Reality `fingerprint` in Xray outbounds and `vless://` links based on the client OS (detected via the `x-device-os` header, then the User-Agent; falls back to `firefox`). |
| `APPEND_TRAFFIC_LEFT` | `false` | Append the formatted `traffic-left` response header value (taken from each linked subscription) to merged host remarks. Skipped when the header is absent. |
| `APPLY_SPIDER_X` | `false` | Set a random Reality `spiderX` (`/?q=<12 hex>`, new on every request) on every Xray outbound with `realitySettings` and `spx=` on every `vless://` link with `security=reality`. Overwrites any value set by the panel. |

# Contributors

Check [open issues](https://github.com/ascella-network/subscription-page/issues) to help the progress of this project.