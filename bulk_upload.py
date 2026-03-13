import firebase_admin
from firebase_admin import credentials, firestore
import json
import os

# 1. 파이어베이스 인증
cred_path = "serviceAccountKey.json"
if not os.path.exists(cred_path):
    print(f"❌ 에러: {cred_path} 파일이 없습니다.")
    exit(1)

cred = credentials.Certificate(cred_path)
firebase_admin.initialize_app(cred)
db = firestore.client()

# 2. 데이터 로드
json_path = "etf_data_dump.json"
if not os.path.exists(json_path):
    print(f"❌ 에러: {json_path} 파일이 없습니다. 먼저 extract_data.ts를 실행하세요.")
    exit(1)

with open(json_path, "r", encoding="utf-8") as f:
    etf_data = json.load(f)

print(f"🚀 총 {len(etf_data)}개의 ETF 데이터를 업로드 시작합니다...")

# 3. 일괄 업로드 (Batch 사용 권장이나 데이터 양이 아주 많지 않으므로 순차 처리 또는 작은 배구 처리)
batch = db.batch()
count = 0

for etf in etf_data:
    symbol = etf.get("symbol")
    if not symbol:
        continue
    
    doc_ref = db.collection("etfs").document(symbol)
    batch.set(doc_ref, etf)
    count += 1
    
    # 500개 단위로 커밋 (Firestore Batch 제한)
    if count % 500 == 0:
        batch.commit()
        batch = db.batch()
        print(f"📦 {count}개 완료...")

batch.commit()
print(f"✅ 총 {count}개의 ETF 데이터 업로드 대성공!")
