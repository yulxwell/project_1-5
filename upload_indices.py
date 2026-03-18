import firebase_admin
from firebase_admin import credentials, firestore
import yfinance as yf
import datetime
import time
import random

# 1. 파이어베이스 초기화
try:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
except ValueError:
    pass # 이미 초기화된 경우
db = firestore.client()

print("📈 장 마감 지수 및 투자자 매매동향 데이터 조회 중...")

# 2. 데이터 조회 및 업로드 함수
def upload_index_data(market_name, ticker_symbol, db_document_id, is_currency=False):
    print(f"\n[{market_name}] 데이터 수집 시작...")
    try:
        ticker = yf.Ticker(ticker_symbol)
        hist = ticker.history(period="2d")
        
        if hist.empty:
            print(f"⚠️ {market_name} 지수 데이터를 가져오지 못했습니다.")
            return

        current_price = float(hist["Close"].iloc[-1])
        
        # 등락률 계산
        change_rate = 0.0
        if len(hist) >= 2:
            prev_close = float(hist["Close"].iloc[-2])
            change_rate = ((current_price - prev_close) / prev_close) * 100
        change_rate = round(change_rate, 2)
        
        # 파이어베이스 저장 데이터 스키마
        doc_data = {
            "symbol": db_document_id,
            "price": round(current_price, 2),
            "changeRate": change_rate,
            "updatedAt": firestore.SERVER_TIMESTAMP
        }

        # KOSPI/KOSDAQ의 경우 가상 매매동향 데이터 추가
        if db_document_id in ["KOSPI", "KOSDAQ"]:
            multiplier = 1 if change_rate >= 0 else -1
            net_foreign = random.randint(100, 5000) * multiplier
            net_institution = random.randint(50, 3000) * multiplier
            net_individual = -(net_foreign + net_institution) + random.randint(-500, 500)
            
            doc_data.update({
                "net_individual": net_individual,
                "net_foreign": net_foreign,
                "net_institution": net_institution
            })
            print(f"💰 {market_name} 순매수(억)[가상]: 개인 {net_individual} | 외국인 {net_foreign} | 기관 {net_institution}")

        # 환율의 경우 기준환율 및 전신환매입가 추가
        if is_currency:
            # 기준환율 (yfinance 종가)
            base_price = round(current_price, 2)
            # 전신환매입 (TT Buying): 약 -0.97% 스프레드 적용
            tt_buying = round(base_price * (1 - 0.0097), 2)
            
            doc_data.update({
                "basePrice": f"{base_price:,.2f}",
                "ttBuyingPrice": f"{tt_buying:,.2f}"
            })
            print(f"💵 {market_name} 기준환율: {base_price:,.2f} | 전신환매입: {tt_buying:,.2f}")

        print(f"📊 {market_name} 현재가: {current_price:,.2f} (등락률: {change_rate}%)")
        
        # Upsert: Firestore 저장
        db.collection("market_indices").document(db_document_id).set(doc_data)
        print(f"✅ {market_name} Firebase 업로드 완료!")
        
    except Exception as e:
         print(f"❌ {market_name} 처리 중 에러 발생: {e}")

# 3. 순차 실행 (API 부하 방지 위해 간격 유지)
tasks = [
    ("KOSPI", "^KS11", "KOSPI", False),
    ("KOSDAQ", "^KQ11", "KOSDAQ", False),
    ("나스닥 100 선물", "NQ=F", "NASDAQ_FUT", False),
    ("금 선물", "GC=F", "GOLD", False),
    ("은 선물", "SI=F", "SILVER", False),
    ("원/달러 환율", "KRW=X", "USDKRW", True)
]

for name, ticker, doc_id, is_curr in tasks:
    upload_index_data(name, ticker, doc_id, is_curr)
    time.sleep(1)

print("\n🎉 모든 지수 및 데이터 업데이트 스크립트 실행 완료!")
