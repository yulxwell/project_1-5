import axios from 'axios';
import { ETF_DATABASE } from '../../data/etfDatabase';
export type { EtfInfo, EtfDataPoint, Holding } from '../../data/etfDatabase';

export async function fetchAllEtfs() {
    // 실제 서비스라면 여기서 백엔드 페이징/필터 API 호출 
    return new Promise(resolve => setTimeout(() => resolve(ETF_DATABASE), 400));
}

export async function fetchUsEtfData(symbol: string) {
    const apiKey = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY;
    const found = ETF_DATABASE.find(e => e.symbol === symbol) || ETF_DATABASE[0];

    try {
        if (!apiKey || apiKey === 'DEMO_KEY') {
            return new Promise(resolve => setTimeout(() => resolve(found), 300));
        }
        const response = await axios.get(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`);
        if (response.data && response.data['Global Quote']) {
            return found;
        }
        throw new Error("Invalid API response format");
    } catch (error) {
        return found;
    }
}
