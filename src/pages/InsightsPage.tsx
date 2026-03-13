import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { BLOG_POSTS } from '../data/blogPosts';

interface InsightsPageProps {
    onReadPost?: (id: string) => void;
}

export default function InsightsPage({ onReadPost }: InsightsPageProps) {
    return (
        <div className="animate-fade-in text-left">
            <Helmet>
                <title>Insights & Blog - ETF Dash</title>
            </Helmet>

            <div className="mb-12">
                <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">Market Insights</h1>
                <p className="mt-3 text-lg text-gray-500 dark:text-finance-muted font-medium max-w-2xl">
                    금융 전문가들이 분석한 ETF 투자 전략과 시장 정보를 확인해보세요.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {BLOG_POSTS.map(post => (
                    <Link 
                        key={post.id} 
                        to={`/insights/${post.id}`}
                        className="group bg-white dark:bg-finance-surface rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
                    >
                        <div 
                            className="h-48 bg-gray-200 dark:bg-slate-700 relative overflow-hidden bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                            style={{ backgroundImage: `url('${post.imageUrl}')` }}
                        >
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                            <div className="absolute top-4 left-4">
                                <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-[10px] font-black rounded-full uppercase tracking-widest border border-white/30">
                                    {post.category}
                                </span>
                            </div>
                        </div>
                        <div className="p-8">
                            <p className="text-xs font-bold text-finance-primary mb-3">{post.date}</p>
                            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-4 group-hover:text-finance-primary transition-colors leading-snug">
                                {post.title}
                            </h3>
                            <p className="text-gray-500 dark:text-finance-muted text-sm leading-relaxed line-clamp-2 font-medium">
                                {post.summary}
                            </p>
                            <div className="mt-8 flex items-center text-sm font-black text-gray-900 dark:text-white group-hover:gap-2 transition-all">
                                Read More
                                <svg className="w-4 h-4 ml-1 group-hover:ml-2 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
