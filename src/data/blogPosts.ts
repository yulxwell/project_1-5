export interface BlogPost {
    id: string;
    title: string;
    summary: string;
    content: string;
    date: string;
    category: string;
    imageUrl: string;
}

export const BLOG_POSTS: BlogPost[] = [
    {
        id: 'ai-etf-investing',
        title: 'AI가 주도하는 ETF 투자 혁명',
        summary: '인공지능 기술이 ETF 포트폴리오 관리에 미치는 영향과 미래 전망을 분석합니다.',
        content: `인공지능(AI) 기술은 금융 시장의 패러다임을 바꾸고 있습니다. 특히 ETF 시장에서 AI의 역할은 단순한 자동화를 넘어 고도화된 데이터 분석과 예측 모델링으로 진화하고 있습니다. ...`,
        date: '2024.03.10',
        category: 'Market Trends',
        imageUrl: '/images/blog/ai-blog.png'
    },
    {
        id: 'dividend-kings',
        title: '2024년 주목해야 할 배당성장 ETF',
        summary: '불확실한 시장 환경에서 안정적인 현금 흐름을 창출할 수 있는 핵심 배당 ETF 리스트.',
        content: `고금리 상황이 지속되면서 배당 수익의 중요성이 더욱 커지고 있습니다. 배당성장 ETF는 단순한 배당수익률을 넘어 기업의 기초 체력과 성장성을 동시에 고려하는 전략입니다. ...`,
        date: '2024.03.08',
        category: 'Dividend',
        imageUrl: '/images/blog/dividend-blog.png'
    },
    {
        id: 'semi-supercycle',
        title: '반도체 슈퍼사이클과 ETF 투자',
        summary: 'AI 반도체 수요 폭발이 반도체 관련 ETF 수익률에 미치는 영향 분석.',
        content: `전 세계적인 AI 열풍은 반도체 산업의 새로운 슈퍼사이클을 불러오고 있습니다. 엔비디아를 필두로 한 반도체 밸류체인 전반에 걸친 성장세는 관련 ETF의 폭발적인 수익률로 증명되고 있습니다. ...`,
        date: '2024.03.05',
        category: 'Tech Insight',
        imageUrl: '/images/blog/semi-blog.png'
    }
];
