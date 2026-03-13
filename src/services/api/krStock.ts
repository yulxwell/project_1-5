import { ETF_DATABASE } from '../../data/etfDatabase';

export async function fetchAllEtfs() {
    // 한국 시장(KR) ETF만 필터링하여 반환
    const krEtfs = ETF_DATABASE.filter(e => e.market === 'KR');
    return new Promise(resolve => setTimeout(() => resolve(krEtfs), 400));
}

export async function fetchKrEtfData(symbol: string) {
    const found = ETF_DATABASE.find(e => e.symbol === symbol && e.market === 'KR') || ETF_DATABASE.find(e => e.market === 'KR');
    return new Promise(resolve => setTimeout(() => resolve(found), 300));
}
