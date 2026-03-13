import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import { BLOG_POSTS } from '../data/blogPosts';
import AdBanner from '../components/ads/AdBanner';

export default function InsightDetailPage() {
    const { id } = useParams<{ id: string }>();
    const post = BLOG_POSTS.find(p => p.id === id);

    if (!post) {
        return (
            <div className="text-center py-20 px-4">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white">포스트를 찾을 수 없습니다.</h2>
                <Link to="/insights" className="mt-6 inline-block text-finance-primary font-bold hover:underline">목록으로 돌아가기</Link>
            </div>
        );
    }

    return (
        <div className="animate-fade-in max-w-4xl mx-auto text-left">
            <Helmet>
                <title>{post.title} - ETF Dash Insights</title>
                <meta name="description" content={post.summary} />
            </Helmet>

            <Link to="/insights" className="inline-flex items-center text-sm font-black text-gray-400 hover:text-finance-primary mb-10 transition-colors group">
                <svg className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                BACK TO LIST
            </Link>

            <article className="bg-white dark:bg-finance-surface rounded-3xl border border-gray-200 dark:border-gray-800 p-8 sm:p-12 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                    <span className="px-3 py-1 bg-finance-primary/10 text-finance-primary text-[10px] font-black rounded-full uppercase tracking-widest border border-finance-primary/20">
                        {post.category}
                    </span>
                    <span className="text-xs font-bold text-gray-400">{post.date}</span>
                </div>
                
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white leading-[1.1] tracking-tight mb-8">
                    {post.title}
                </h1>

                {post.imageUrl && (
                    <div className="mb-10 rounded-3xl overflow-hidden h-[300px] sm:h-[400px]">
                        <img 
                            src={post.imageUrl} 
                            alt={post.title} 
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}
                
                <div className="w-full h-[1px] bg-gray-100 dark:bg-gray-800 mb-10"></div>

                <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-black prose-headings:tracking-tight prose-a:text-finance-primary prose-img:rounded-3xl">
                    <ReactMarkdown>{post.content}</ReactMarkdown>
                </div>

                <div className="mt-16 pt-10 border-t border-gray-100 dark:border-gray-800">
                    <AdBanner type="rectangle" />
                </div>
            </article>

            {/* Related Posts Simple Footer */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {BLOG_POSTS.filter(p => p.id !== id).slice(0, 2).map(p => (
                    <Link key={p.id} to={`/insights/${p.id}`} className="p-6 bg-gray-50 dark:bg-slate-800/40 rounded-2xl border border-transparent hover:border-finance-primary transition-all">
                        <p className="text-[10px] font-bold text-gray-400 mb-1">NEXT INSIGHT</p>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">{p.title}</h4>
                    </Link>
                ))}
            </div>
        </div>
    );
}
