import subprocess

def get_dangling_commits():
    try:
        out = subprocess.check_output(['git', 'fsck', '--lost-found'], stderr=subprocess.STDOUT).decode()
        commits = []
        for line in out.splitlines():
            if 'dangling commit' in line:
                commits.append(line.split()[2])
        return commits
    except Exception as e:
        print(f"Error in fsck: {e}")
        return []

def check_commit(hash):
    try:
        out = subprocess.check_output(['git', 'log', '-1', '--oneline', hash], stderr=subprocess.STDOUT).decode().strip()
        print(f"Commit: {hash} - {out}")
    except Exception as e:
        print(f"Error showing commit {hash}: {e}")

commits = get_dangling_commits()
print(f"Found {len(commits)} dangling commits.")
for c in commits:
    check_commit(c)
