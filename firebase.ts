import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 발급받으신 Firebase 설정값
const firebaseConfig = {
    apiKey: "AIzaSyBrzWja5y3Hz2dqKQcF297i04-uPnR1mQo",
    authDomain: "project1-5-etf-db.firebaseapp.com",
    projectId: "project1-5-etf-db",
    storageBucket: "project1-5-etf-db.firebasestorage.app",
    messagingSenderId: "367949455735",
    appId: "1:367949455735:web:a33ca098e34bfe64a48172"
};

// 파이어베이스 초기화 및 DB(Firestore) 내보내기
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);