import base64, json, os, subprocess

OWNER, REPO = "khakedtalaat333333-wq", "edu-platform"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def gh(endpoint, method="GET", payload=None):
    cmd = ["gh", "api", endpoint, "-X", method]
    if payload is not None:
        cmd += ["--input", "-"]
    r = subprocess.run(cmd, input=json.dumps(payload).encode() if payload is not None else None,
                       capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(f"{method} {endpoint}: {r.stderr.decode()[:500]}")
    return json.loads(r.stdout) if r.stdout.strip() else None

ref = None
try:
    ref = gh(f"repos/{OWNER}/{REPO}/git/ref/heads/main")
except RuntimeError:
    pass
base_commit = ref["object"]["sha"] if ref else None
print("base:", base_commit)

tree_entries = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d != ".git" and d != "__pycache__"]
    for fn in filenames:
        full = os.path.join(dirpath, fn)
        rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
        with open(full, "rb") as f:
            data = f.read()
        blob = gh(f"repos/{OWNER}/{REPO}/git/blobs", "POST",
                  {"content": base64.b64encode(data).decode(), "encoding": "base64"})
        tree_entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print("blob:", rel, len(data))

tree_payload = {"tree": tree_entries}
if base_commit:
    tree_payload["base_tree"] = base_commit
tree = gh(f"repos/{OWNER}/{REPO}/git/trees", "POST", tree_payload)

commit_payload = {
    "message": "منصة الثانوية العامة: 9 مواد، 72 درس، 14400 سؤال، شرح وفيديوهات وامتحانات",
    "tree": tree["sha"],
    "parents": [base_commit] if base_commit else [],
}
commit = gh(f"repos/{OWNER}/{REPO}/git/commits", "POST", commit_payload)

if base_commit:
    gh(f"repos/{OWNER}/{REPO}/git/refs/heads/main", "PATCH", {"sha": commit["sha"], "force": False})
else:
    gh(f"repos/{OWNER}/{REPO}/git/refs", "POST", {"ref": "refs/heads/main", "sha": commit["sha"]})
print("pushed:", commit["sha"])
