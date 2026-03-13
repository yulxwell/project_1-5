import subprocess

def get_blobs():
    try:
        out = subprocess.check_output(['git', 'rev-list', '--objects', '--all'], stderr=subprocess.STDOUT).decode()
        blobs = []
        for line in out.splitlines():
            parts = line.split()
            if len(parts) >= 1:
                blobs.append(parts[0])
        return blobs
    except Exception as e:
        print(f"Error: {e}")
        return []

def find_file_in_blob(blob_hash, search_keywords):
    try:
        content = subprocess.check_output(['git', 'cat-file', '-p', blob_hash], stderr=subprocess.STDOUT).decode(errors='ignore')
        for keyword in search_keywords:
            if keyword in content:
                print(f"--- Found keyword '{keyword}' in blob {m} ---")
                print(content[:200] + "...") # Print first 200 chars
                return True
    except:
        pass
    return False

blobs = list(set(get_blobs()))
print(f"Checking {len(blobs)} blobs...")
search_keywords = ["KrEtfPage", "DividendPage", "EtfMapPage", "InsightsPage"]

for b in blobs:
    find_file_in_blob(b, search_keywords)
