import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Layout from './components/Layout';
import UsEtfPage from './pages/UsEtfPage';
import KrEtfPage from './pages/KrEtfPage';
import DividendPage from './pages/DividendPage';
import EtfMapPage from './pages/EtfMapPage';
import InsightsPage from './pages/InsightsPage';
import InsightDetailPage from './pages/InsightDetailPage';
import OverviewPage from './pages/OverviewPage';
import MarketIndex from './components/dashboard/MarketIndex';

export default function App() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);

  const handleSelectMapEtf = (market: 'US' | 'KR', ticker: string) => {
    setSelectedTicker(ticker);
    navigate(market === 'US' ? '/us' : '/kr');
  };

  const handleReadPost = (id: string) => {
    navigate(`/insights/${id}`);
  };

  return (
    <Layout>
      <div className="w-full pb-10 min-h-screen px-2 md:px-4">
        <Routes>
          <Route path="/overview" element={<OverviewPage />} />
          
          {/* Market-specific Routes */}
          <Route path="/us" element={
            <div className="animate-fade-in">
              <Helmet>
                <title>{i18n.language?.startsWith('en') ? "US ETF Dashboard - ETF Dash" : "미국 ETF 대시보드 - ETF Dash"}</title>
              </Helmet>
              <div className="mb-8 text-left">
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-finance-text tracking-tight">
                  {t('dashboard.us_market', '미국 시장 (US)')}
                </h1>
                <p className="mt-2 text-base text-gray-500 dark:text-finance-muted font-medium">{t('dashboard.desc')}</p>
              </div>
              <UsEtfPage initialTicker={selectedTicker} />
            </div>
          } />

          <Route path="/kr" element={
            <div className="animate-fade-in">
              <Helmet>
                <title>{i18n.language?.startsWith('en') ? "KR ETF Dashboard - ETF Dash" : "한국 ETF 대시보드 - ETF Dash"}</title>
              </Helmet>
              <div className="mb-8 text-left">
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-finance-text tracking-tight">
                  {t('dashboard.kr_market', '한국 시장 (KR)')}
                </h1>
                <p className="mt-2 text-base text-gray-500 dark:text-finance-muted font-medium">{t('dashboard.desc')}</p>
              </div>
              <KrEtfPage initialTicker={selectedTicker} />
            </div>
          } />

          {/* OTHER ROUTES */}
          <Route path="/market" element={<div className="animate-fade-in"><MarketIndex /></div>} />
          <Route path="/map" element={<EtfMapPage onSelectEtf={handleSelectMapEtf} />} />
          <Route path="/calc" element={<DividendPage />} />
          <Route path="/insights" element={<InsightsPage onReadPost={handleReadPost} />} />
          <Route path="/insights/:id" element={<InsightDetailPage />} />

          {/* REDIRECTS */}
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </div>
    </Layout>
  );
}
