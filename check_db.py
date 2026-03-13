import firebase_admin
from firebase_admin import credentials, firestore

try:
    cred = credentials.Certificate('serviceAccountKey.json')
    firebase_admin.initialize_app(cred)
    db = firestore.client()
    docs = db.collection('etfs').limit(5).get()
    if not docs:
        print("No documents found in 'etfs' collection.")
    for d in docs:
        data = d.to_dict()
        print(f"{d.id}: market={data.get('market')}, symbol={data.get('symbol')}")
except Exception as e:
    print(f"Error: {e}")
