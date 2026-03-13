export interface EtfDataPoint {
    date: string;
    price: number;
}

export interface Holding {
    symbol: string;
    name: string;
    weight: number;
}

export interface EtfInfo {
    symbol: string;
    name: string;
    nameEn: string;
    market: 'US' | 'KR';
    description: string;
    descriptionEn: string;
    theme: string;
    direction: 'Long' | 'Inverse';
    leverage: number;
    currentPrice: number;
    dividendYield: number;
    ytdReturn: number;
    topHoldings?: Holding[];
    totalHoldingsCount?: number;
    historicalData: EtfDataPoint[];
}

const generateMockHistory = (basePrice: number, volatility: number, trend: number) => {
    let price = basePrice;
    return Array.from({ length: 12 }, (_, i) => {
        price = price * (1 + trend + (Math.random() - 0.5) * volatility);
        return {
            date: `2023-${String(i + 1).padStart(2, '0')}-01`,
            price: Number(price.toFixed(2))
        };
    });
};

const US_PREFIXES = ["iShares", "Vanguard", "SPDR", "Invesco", "Schwab", "Global X", "ARK"];
const US_THEMES = ["S&P 500", "Nasdaq 100", "Total Market", "Growth", "Dividend", "Tech", "Semiconductor", "AI"];
const KR_THEMES = ["200", "Semicon", "Battery", "Bio", "Meta", "Green"];

const RANDOM_STOCKS = [
    { symbol: 'MSFT', name: 'Microsoft' }, { symbol: 'AAPL', name: 'Apple' }, { symbol: 'NVDA', name: 'Nvidia' },
    { symbol: 'GOOGL', name: 'Alphabet' }, { symbol: 'AMZN', name: 'Amazon' }, { symbol: 'META', name: 'Meta' },
    { symbol: 'TSLA', name: 'Tesla' }, { symbol: 'AVGO', name: 'Broadcom' }, { symbol: 'COST', name: 'Costco' },
    { symbol: 'ADBE', name: 'Adobe' }, { symbol: 'AMD', name: 'AMD' }, { symbol: 'NFLX', name: 'Netflix' },
    { symbol: 'PEP', name: 'PepsiCo' }, { symbol: 'LIN', name: 'Linde' }, { symbol: 'TMUS', name: 'T-Mobile' },
    { symbol: 'INTC', name: 'Intel' }, { symbol: 'CSCO', name: 'Cisco' }, { symbol: 'TXN', name: 'Texas Inst' },
    { symbol: 'QCOM', name: 'Qualcomm' }, { symbol: 'AMAT', name: 'Applied Mat' }, { symbol: 'ISRG', name: 'Intuitive' },
    { symbol: 'BKNG', name: 'Booking' }, { symbol: 'GILD', name: 'Gilead' }, { symbol: 'MDLZ', name: 'Mondelez' },
    { symbol: '005930', name: 'Samsung' }, { symbol: '000660', name: 'Hynix' }, { symbol: '035420', name: 'NAVER' },
    { symbol: '035720', name: 'Kakao' }, { symbol: '005380', name: 'Hyundai' }, { symbol: '000270', name: 'Kia' },
    { symbol: '051910', name: 'LG Chem' }, { symbol: '005490', name: 'POSCO' }, { symbol: '105560', name: 'KB Fin' },
    { symbol: '055550', name: 'Shinhan' }
];

function generateRandomHoldings(count: number): Holding[] {
    const shuffled = [...RANDOM_STOCKS].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));
    let remainingWeight = 100;

    return selected.map((stock, idx) => {
        let weight = 0;
        if (idx === selected.length - 1) {
            weight = Number(remainingWeight.toFixed(2));
        } else {
            // Adjust distribution to make it more realistic for 20 holdings
            weight = Number((Math.random() * (remainingWeight * (2 / count))).toFixed(2));
            remainingWeight -= weight;
        }
        return { ...stock, weight };
    }).sort((a, b) => b.weight - a.weight);
}

function generateRandomSymbol(length: number, isKorean = false) {
    if (isKorean) return String(Math.floor(Math.random() * 900000) + 100000).padStart(6, '0');
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
}

function generateRichDescription(name: string, theme: string, market: 'US' | 'KR', direction: string, leverage: number, lang: 'ko' | 'en'): string {
    if (lang === 'en') {
        let desc = `${name} tracks the ${theme} segment in ${market}. `;
        if (direction === 'Inverse') desc += `Structured as ${Math.abs(leverage)}x inverse fund. `;
        else if (leverage > 1) desc += `Provides ${leverage}x leveraged exposure. `;
        desc += "Highly liquid for strategic positioning.";
        return desc;
    }
    // Korean version using unicode characters to avoid encoding issues during build
    let marketName = market === 'US' ? '\uBBF8\uAD6D' : '\uD55C\uAD6D'; // 미국 / 한국
    let desc = `${name}\uC740(\uB294) ${marketName} \uC2DC\uC7A5\uC758 ${theme} \uD14C\uB9C8\uB97C \uCD94\uC885\uD558\uB294 \uC0C1\uD488\uC745\uB2C8\uB2E4. `; 
    if (direction === 'Inverse') desc += `${Math.abs(leverage)}\uBC30 \uC778\uBC84\uC2A4 \uAD6C\uC870\uC745\uB2C8\uB2E4. `; // 배 인버스
    else if (leverage > 1) desc += `${leverage}\uBC30 \uB808\uBC84\uB9AC\uC9C0 \uC0C1\uD488\uC745\uB2C8\uB2E4. `; // 배 레버리지
    return desc + "\uD6A8\uC728\uC801\uC778 \uC2DC\uC7A5 \uC911\uC2EC\uC744 \uC9C0\uC6D0\uD569\uB2C8\uB2E4.";
}

const generateExtensiveDb = (): EtfInfo[] => {
    const etfs: EtfInfo[] = [];
    const leverageOptions = [1, 1.5, 2, 3];

    // US ETFs
    for (let i = 0; i < 60; i++) {
        const theme = US_THEMES[Math.floor(Math.random() * US_THEMES.length)];
        const name = `${US_PREFIXES[Math.floor(Math.random() * US_PREFIXES.length)]} ${theme} ETF`;
        const symbol = generateRandomSymbol(3);
        const price = Number((Math.random() * 200 + 20).toFixed(2));
        const direction = Math.random() > 0.7 ? 'Inverse' : 'Long';
        const leverage = leverageOptions[Math.floor(Math.random() * leverageOptions.length)];

        etfs.push({
            symbol, name, nameEn: name, market: 'US', theme, direction, leverage, currentPrice: price, 
            dividendYield: 1.2, ytdReturn: 5.5, 
            description: generateRichDescription(name, theme, 'US', direction, leverage, 'ko'),
            descriptionEn: generateRichDescription(name, theme, 'US', direction, leverage, 'en'),
            topHoldings: generateRandomHoldings(20), 
            totalHoldingsCount: Math.floor(Math.random() * 70) + 30, // 30 ~ 100
            historicalData: generateMockHistory(price, 0.08, 0.01)
        });
    }

    // KR ETFs
    for (let i = 0; i < 40; i++) {
        const theme = KR_THEMES[Math.floor(Math.random() * KR_THEMES.length)];
        const name = `TIGER ${theme}`;
        const symbol = generateRandomSymbol(6, true);
        const price = Math.floor(Math.random() * 50000 + 5000);
        const direction = Math.random() > 0.8 ? 'Inverse' : 'Long';
        const leverage = leverageOptions[Math.floor(Math.random() * (direction === 'Long' ? 3 : 2))]; // Less inverse for KR

        etfs.push({
            symbol, name, nameEn: name, market: 'KR', theme, direction, leverage, currentPrice: price, 
            dividendYield: 1.8, ytdReturn: -2.1, 
            description: generateRichDescription(name, theme, 'KR', direction, leverage, 'ko'),
            descriptionEn: generateRichDescription(name, theme, 'KR', direction, leverage, 'en'),
            topHoldings: generateRandomHoldings(20), 
            totalHoldingsCount: Math.floor(Math.random() * 100) + 50, // 50 ~ 150
            historicalData: generateMockHistory(price, 0.05, 0.005)
        });
    }
    return etfs;
};

export const ETF_DATABASE = generateExtensiveDb();
