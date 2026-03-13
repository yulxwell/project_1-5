import firebase_admin
from firebase_admin import credentials, firestore
import yfinance as yf
import time

# 1. 파이어베이스 로그인
try:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
except ValueError:
    pass
db = firestore.client()

print("🇺🇸 야후 파이낸스에서 미국 ETF 데이터 수집 중...\n")

# 2. 미장 핵심 ETF 마스터 명단 (나중에 여기에 계속 추가하면 됨!)
us_etfs = [
    # 시장 지수
    {"symbol": "SPY", "name_ko": "SPDR S&P 500", "category": "시장지수", "description_ko": "미국 S&P 500 지수를 추종하는 세계 최대 규모의 ETF입니다."},
    {"symbol": "IVV", "name_ko": "iShares Core S&P 500", "category": "시장지수", "description_ko": "SPY와 동일하게 S&P 500을 추종하지만 수수료가 더 저렴합니다."},
    {"symbol": "QQQ", "name_ko": "Invesco QQQ", "category": "기술주", "description_ko": "미국 나스닥 100 지수를 추종하며, 빅테크에 집중 투자합니다."},
    # 배당주
    {"symbol": "SCHD", "name_ko": "Schwab US Dividend Equity", "category": "배당", "description_ko": "10년 이상 꾸준히 배당을 늘려온 미국 우량 배당주에 투자합니다."},
    {"symbol": "JEPI", "name_ko": "JPMorgan Equity Premium Income", "category": "배당", "description_ko": "커버드콜 전략을 사용하여 매월 높은 배당금을 지급하는 ETF입니다."},
    {"symbol": "VIG", "name_ko": "Vanguard Dividend Appreciation", "category": "배당", "description_ko": "배당 성장성이 높은 우량 기업들에 투자합니다."},
    # 섹터 / 테마
    {"symbol": "SOXX", "name_ko": "iShares Semiconductor", "category": "반도체", "description_ko": "미국 핵심 반도체 기업(엔비디아, AMD 등)에 분산 투자합니다."},
    {"symbol": "XLK", "name_ko": "Technology Select Sector SPDR", "category": "기술주", "description_ko": "S&P 500 내 핵심 기술주(애플, 마이크로소프트 등)에 투자합니다."},
    {"symbol": "GLD", "name_ko": "SPDR Gold Shares", "category": "원자재", "description_ko": "실물 금 가격을 추종하는 가장 대표적인 안전자산 ETF입니다."},
    # 채권
    {"symbol": "TLT", "name_ko": "iShares 20+ Year Treasury Bond", "category": "채권", "description_ko": "미국 20년 이상 장기 국채에 투자하여 금리 인하 시 수혜를 봅니다."},
    # 고위험 레버리지 & 인버스
    {"symbol": "TQQQ", "name_ko": "ProShares UltraPro QQQ", "category": "레버리지", "direction": "Long", "leverage": 3, "description_ko": "나스닥 100 3배 추종"},
{"symbol": "SQQQ", "name_ko": "ProShares UltraPro Short QQQ", "category": "인버스", "direction": "Short", "leverage": 3, "description_ko": "나스닥 100 3배 역추종"},
{"symbol": "SOXL", "name_ko": "Direxion Daily Semiconductor Bull 3X", "category": "레버리지", "description_ko": "필라델피아 반도체 지수를 3배로 추종하는 초고위험 상품입니다."}
]

success_count = 0

# 3. 야후 파이낸스에서 데이터 긁어와서 파이어베이스에 업로드
for etf in us_etfs:
    symbol = etf["symbol"]
    try:
        ticker = yf.Ticker(symbol)
        info = ticker.info
        
        # 주가 정보 안전하게 가져오기 (야후 데이터 구조 변경 대비)
        current_price = info.get("currentPrice", info.get("regularMarketPrice", info.get("previousClose", 0)))
        dividend_yield = round(info.get("dividendYield", 0) * 100, 2) if info.get("dividendYield") else 0.0
        ytd_return = round(info.get("ytdReturn", 0) * 100, 2) if info.get("ytdReturn") else 0.0
        
        # --- [자동 특성 감지 로직] ---
        # 기본값 설정
        direction = etf.get("direction", "Long")
        leverage = etf.get("leverage", 1)
        name_en = info.get("longName", etf["name_ko"])
        
        # 테마 설정 (카테고리 기반)
        category_ko = etf["category"]
        category_en_map = {
            "시장지수": "Market Index",
            "기술주": "Technology",
            "배당": "Dividend",
            "반도체": "Semiconductor",
            "원자재": "Commodity",
            "채권": "Bond",
            "레버리지": "Leverage",
            "인버스": "Inverse"
        }
        theme_ko = category_ko
        theme_en = category_en_map.get(category_ko, "ETF")

        # 마스터 리스트에 명시되지 않은 경우만 이름으로 추측
        if "direction" not in etf:
            if "Short" in name_en or "Bear" in name_en or "Inverse" in name_en:
                direction = "Short"
        
        if "leverage" not in etf:
            if "3X" in name_en.upper():
                leverage = 3
            elif "2X" in name_en.upper():
                leverage = 2
        # ---------------------------

        doc_data = {
            "symbol": symbol,
            "name_ko": etf["name_ko"],
            "name_en": name_en,
            "market": "US", # 꼬리표: 미국 주식!
            "category": category_ko,
            "theme_ko": theme_ko,
            "theme_en": theme_en,
            "direction": direction,
            "leverage": leverage,
            "description_ko": etf["description_ko"],
            "currentPrice": current_price,
            "dividendYield": dividend_yield,
            "ytdReturn": ytd_return,
            "aum": info.get("totalAssets", 0), # 운용 자산 규모 추가!
            "updatedAt": firestore.SERVER_TIMESTAMP
        }
        
        # 파이어베이스에 저장
        db.collection("etfs").document(symbol).set(doc_data)
        success_count += 1
        
        print(f"✅ [{symbol}] {etf['name_ko']} 업로드 완료! (현재가: ${current_price})")
        time.sleep(0.5) # 야후파이낸스 차단 방지용 약간의 휴식
        
    except Exception as e:
        print(f"❌ [{symbol}] 업로드 실패: {e}")

print(f"\n🎉 🇺🇸 미장 핵심 ETF {success_count}개 파이어베이스 DB 업로드 완료!")