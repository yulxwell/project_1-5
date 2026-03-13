import firebase_admin
from firebase_admin import credentials, firestore
from pykrx import stock
import datetime
import time

# 1. 파이어베이스 로그인
try:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
except ValueError:
    pass # 이미 초기화된 경우 패스
db = firestore.client()

print("🇰🇷 한국거래소(KRX) ETF 데이터 조회 중...")

# 2. 확실한 방법: 오늘부터 하루씩 빼면서 데이터가 있는 최신 영업일 찾기
today = datetime.datetime.today()
df = None
target_date = ""

for i in range(10): # 최대 10일 전까지만 거슬러 올라감
    check_date = today - datetime.timedelta(days=i)
    date_str = check_date.strftime("%Y%m%d")
    
    # 해당 날짜 데이터 요청
    df_temp = stock.get_etf_ohlcv_by_ticker(date_str)
    
    # 표가 비어있지 않고 '거래대금' 기둥이 있으면 빙고!
    if not df_temp.empty and "거래대금" in df_temp.columns:
        df = df_temp
        target_date = date_str
        print(f"📅 기준일: {target_date} (가장 최근 장 마감일) 데이터 발견!")
        break

if df is None:
    print("❌ 최근 10일 내의 데이터를 찾을 수 없습니다.")
    exit()

# 3. '거래대금' 기준으로 내림차순 정렬 후, 상위 200개만 싹둑 자르기!
top_200_df = df.sort_values(by="거래대금", ascending=False).head(200)

print(f"✅ 거래대금 상위 200개 필터링 완료! 파이어베이스 업로드 시작...\n")
# 💡 기획자님의 요청으로 추가된 '국장 마스터 데이터베이스' (예외/정밀 관리용)
# 여기에 티커(종목코드)를 등록해두면 기계가 이름에서 대충 안 찍고 이 데이터를 100% 신뢰합니다.
kr_master = {
    "122630": {"direction": "Long", "leverage": 2, "category": "레버리지", "theme_en": "Leverage"}, # KODEX 레버리지
    "252670": {"direction": "Short", "leverage": 2, "category": "인버스", "theme_en": "Inverse"}, # KODEX 200선물인버스2X
    "114800": {"direction": "Short", "leverage": 1, "category": "인버스", "theme_en": "Inverse"}, # KODEX 인버스
    "091160": {"direction": "Long", "leverage": 1, "category": "반도체", "theme_en": "Semiconductor"}, # KODEX 반도체
    "133690": {"direction": "Long", "leverage": 1, "category": "기술주", "theme_en": "Technology"}, # TIGER 미국나스닥100
    # 필요한 만큼 엑셀처럼 계속 추가하면 됨!
}
success_count = 0

# 4. 200개 데이터를 돌면서 파이어베이스에 꽂아 넣기
for ticker in top_200_df.index:
    try:
        # ETF 한글 이름 가져오기
        name_ko = stock.get_etf_ticker_name(ticker)
        
        # 현재 주가 및 정보
        current_price = int(top_200_df.loc[ticker, "종가"])
        nav = int(top_200_df.loc[ticker, "NAV"]) if "NAV" in top_200_df.columns else current_price
        
        # --- [자동 특성 감지 로직] ---
        # 기본값 설정
        direction = "Long"
        leverage = 1
        category = "국내ETF"
        theme_ko = "국내ETF"
        theme_en = "Domestic ETF"
        
        # 1. 마스터 데이터 우선 적용 (가장 정확함)
        if ticker in kr_master:
            master_info = kr_master[ticker]
            direction = master_info.get("direction", direction)
            leverage = master_info.get("leverage", leverage)
            category = master_info.get("category", category)
            theme_ko = master_info.get("category", category)
            theme_en = master_info.get("theme_en", theme_en)
        else:
            # 2. 마스터 데이터에 없을 경우 이름으로 추측 (지능형 감지)
            if "인버스" in name_ko:
                direction = "Short"
                category = "인버스"
                theme_ko = "인버스"
                theme_en = "Inverse"
            
            if "레버리지" in name_ko:
                leverage = 2
                category = "레버리지"
                theme_ko = "레버리지"
                theme_en = "Leverage"
            elif "2X" in name_ko.upper():
                leverage = 2
                category = "레버리지"
                theme_ko = "레버리지"
                theme_en = "Leverage"
            elif "3X" in name_ko.upper():
                leverage = 3
                category = "레버리지"
                theme_ko = "레버리지"
                theme_en = "Leverage"
            
            # 추가적인 이름 기반 테마 감지
            if "반도체" in name_ko:
                theme_ko = "반도체"
                theme_en = "Semiconductor"
                category = "반도체"
            elif "미국" in name_ko and ("나스닥" in name_ko or "S&P500" in name_ko):
                theme_ko = "해외지수"
                theme_en = "International"
                category = "해외지수"
            elif "배당" in name_ko:
                theme_ko = "배당"
                theme_en = "Dividend"
                category = "배당"
        # ---------------------------

        doc_data = {
            "symbol": ticker,               
            "name_ko": name_ko,             
            "name_en": name_ko,             
            "market": "KR",                 
            "currentPrice": current_price,
            "nav": nav,
            "direction": direction, 
            "leverage": leverage,        
            "category": category,
            "theme_ko": theme_ko,
            "theme_en": theme_en,
            "description_ko": f"한국거래소에 상장된 {name_ko} 입니다.",
            "updatedAt": firestore.SERVER_TIMESTAMP
        }
        
        # DB에 저장 (문서 ID를 티커 번호로)
        db.collection("etfs").document(ticker).set(doc_data)
        success_count += 1
        
        # 터미널에 진행 상황 출력
        if success_count % 20 == 0:
            print(f"🚀 {success_count}/200 개 업로드 완료... ({ticker} {name_ko} | {direction} {leverage}X | {theme_en})")
            
        time.sleep(0.05) # 파이어베이스 과부하 방지

    except Exception as e:
        print(f"❌ {ticker} 업로드 실패: {e}")

print(f"\n🎉 🇰🇷 국장 Top 200개 ETF 파이어베이스 DB 업로드 완벽 성공!")