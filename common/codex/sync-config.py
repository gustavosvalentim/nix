import sys
from pathlib import Path
from tempfile import NamedTemporaryFile

import tomlkit


def merge(local, managed):
    for key, value in managed.items():
        if isinstance(value, dict) and isinstance(local.get(key), dict):
            merge(local[key], value)
        else:
            local[key] = value


source, target = map(Path, sys.argv[1:])
managed = tomlkit.parse(source.read_text())
for skill in managed["skills"]["config"]:
    skill["path"] = str(Path(skill["path"]).expanduser())

for server in managed.get("mcp_servers", {}).values():
    args = server.get("args", [])
    for index, arg in enumerate(args):
        if arg.startswith("~/"):
            args[index] = str(Path(arg).expanduser())
    env = server.get("env", {})
    for key, value in env.items():
        if value.startswith("~/"):
            env[key] = str(Path(value).expanduser())

original = target.read_text() if target.exists() else ""
config = tomlkit.parse(original)
# Retire settings from the previous Nix template.
config.get("agents", {}).pop("max_threads", None)
for flag in ("multi_agent", "rmcp_client"):
    config.get("features", {}).pop(flag, None)

merge(config, managed)
updated = tomlkit.dumps(config)
if updated != original:
    with NamedTemporaryFile("w", dir=target.parent, delete=False) as tmp:
        tmp.write(updated)
    Path(tmp.name).replace(target)
