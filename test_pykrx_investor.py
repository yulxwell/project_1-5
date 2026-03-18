import datetime
from pykrx import stock

today = datetime.datetime.today()
target_date = ""

# 테스트용: 오늘 날짜가 휴일일 수 있으니 며칠 전부터 조회해봅니다.
for i in range(5):
    check_date = today - datetime.timedelta(days=i)
    date_str = check_date.strftime("%Y%m%d")
    
    # KOSPI 지수 정보 조회 (해당 날짜에 데이터가 있는지 확인)
    kospi_ohlcv = stock.get_index_ohlcv(date_str, date_str, "1001") # 1001: 코스피
    if not kospi_ohlcv.empty:
        target_date = date_str
        print(f"📅 기준일: {target_date} 데이터 발견!")
        break

try:
    print("\n--- get_market_trading_value_by_investor (KOSPI) ---")
    investor_df = stock.get_market_trading_value_by_investor(target_date, target_date, "KOSPI")
    print("investor_df:")
    print(investor_df.head())
    print("columns:", investor_df.columns)
    print("index:", investor_df.index)
except Exception as e:
    print("Exception in KOSPI:", e)

try:
    print("\n--- get_market_trading_value_by_investor (KOSDAQ) ---")
    investor_df = stock.get_market_trading_value_by_investor(target_date, target_date, "KOSDAQ")
    print("investor_df:")
    print(investor_df.head())
    print("columns:", investor_df.columns)
    print("index:", investor_df.index)
except Exception as e:
    print("Exception in KOSDAQ:", e)

