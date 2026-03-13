from pykrx import stock
import datetime

print("Testing pykrx...")
today = datetime.datetime.today()
for i in range(5):
    date_str = (today - datetime.timedelta(days=i)).strftime("%Y%m%d")
    df = stock.get_etf_ohlcv_by_ticker(date_str)
    print(f"Date: {date_str}, Empty: {df.empty}")
    if not df.empty:
        print(df.head())
        break
