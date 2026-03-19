import firebase_admin
from firebase_admin import credentials, firestore

try:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
except ValueError:
    pass
db = firestore.client()

print("🔍 Firestore 'market_indices' 데이터 확인 중...")
docs = db.collection("market_indices").get()
for doc in docs:
    data = doc.to_dict()
    has_history = "history" in data
    history_count = len(data.get("history", [])) if has_history else 0
    print(f"[{doc.id}] history 필드 존재: {has_history}, 데이터 개수: {history_count}")
    if history_count > 0:
        print(f"   샘플 데이터: {data['history'][0]}")
