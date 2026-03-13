import React, { useContext, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { format } from 'date-fns';
import { enUS, pl } from 'date-fns/locale';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { DiscussionEmbed } from 'disqus-react';
import { getPostBySlug } from '../lib/posts';
import { AppContext } from '../App';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ErrorBoundary from './ErrorBoundary';

// NOTE: In a real app, you would use your own shortname
const DISQUS_SHORTNAME = 'shouter-budzynskimaciej-pl';

declare global {
    interface Window {
        twttr: any;
    }
}

export const PostView: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const { theme, toggleTheme, language } = useContext(AppContext);
    const post = getPostBySlug(slug || '');

    // Load Twitter widgets when post content or theme changes
    useEffect(() => {
        if (window.twttr?.widgets) {
            window.twttr.widgets.load();
        }
    }, [post?.content, theme]);

    // Update global language state to match post language
    const { setLanguage } = useContext(AppContext);
    useEffect(() => {
        if (post?.lang) {
            const normalizedLang = post.lang.toUpperCase();
            if (normalizedLang !== language) {
                setLanguage(normalizedLang);
            }
        }
    }, [post?.lang, language, setLanguage]);

    if (!post) {
        return (
            <div className="main-content">
                <header className="post-view-header">
                    <button className="back-btn" onClick={() => navigate('/')}><ArrowLeft size={20} /></button>
                    <h1 className="post-view-title">Post</h1>
                </header>
                <div style={{ padding: '20px', textAlign: 'center' }}>Post not found</div>
            </div>
        );
    }

    const disqusConfig = {
        url: window.location.href,
        identifier: post.slug,
        title: post.title,
    };

    return (
        <main className="main-content">
            <header className="post-view-header">
                <div className="post-view-title-group">
                    <button className="back-btn" onClick={() => navigate('/')} aria-label="Go back to feed"><ArrowLeft size={20} /></button>
                    <h1
                        className="post-view-title"
                        onClick={() => {
                            navigate('/');
                            window.scrollTo(0, 0);
                        }}
                        style={{ cursor: 'pointer' }}
                    >
                        Shout
                    </h1>
                </div>
                <div className="header-actions">
                    {post.translationSlug && (
                        <Link
                            to={`/post/${post.translationSlug}`}
                            className="lang-btn active"
                            title={post.lang === 'ENG' ? 'Read in Polish' : 'Read in English'}
                            style={{ textDecoration: 'none', fontSize: '18px', padding: '6px 8px' }}
                            aria-label={post.lang === 'ENG' ? 'Switch to Polish' : 'Switch to English'}
                        >
                            {post.lang === 'ENG' ? '🇵🇱' : '🇺🇸'}
                        </Link>
                    )}
                    <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>
            </header>

            <article className="post" style={{ borderBottom: 'none' }}>
                <img
                    src={`https://budzynskimaciej.pl/img/favicon.svg`}
                    alt={`Avatar of ${post.author}`}
                    className="post-avatar"
                    loading="lazy"
                />
                <div className="post-body">
                    <header className="post-header">
                        <span className="post-author">{post.author}</span>
                        <span className="post-handle">@{post.nickname}</span>
                    </header>
                    <div className="post-content" style={{ fontSize: '17px', marginTop: '12px' }}>
                        <ErrorBoundary>
                            <ReactMarkdown
                                rehypePlugins={[rehypeRaw]}
                                components={{
                                    iframe: ({ node, ...props }) => {
                                        let src = props.src;
                                        if (src && src.includes('instagram.com') && theme === 'dark') {
                                            if (src.includes('?')) {
                                                src += '&theme=dark';
                                            } else {
                                                src += '?theme=dark';
                                            }
                                        }
                                        return <iframe {...props} src={src} title="Social Media Embed" />;
                                    },
                                    blockquote({ node, children, className, ...props }: any) {
                                        if (className === 'twitter-tweet') {
                                            return (
                                                <div key={`${post.slug}-${theme}-${post.lang}`} className="twitter-embed-wrapper">
                                                    <blockquote
                                                        {...props}
                                                        className={className}
                                                        data-theme={theme}
                                                    >
                                                        {children}
                                                    </blockquote>
                                                </div>
                                            );
                                        }
                                        return <blockquote {...props} className={className}>{children}</blockquote>;
                                    },
                                    code({ node, inline, className, children, ...props }: any) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        return !inline && match ? (
                                            <SyntaxHighlighter
                                                {...props}
                                                children={String(children).replace(/\n$/, '')}
                                                style={theme === 'dark' ? oneDark : oneLight}
                                                language={match[1]}
                                                PreTag="div"
                                                className="code-block"
                                            />
                                        ) : (
                                            <code {...props} className={className}>
                                                {children}
                                            </code>
                                        );
                                    }
                                }}
                            >
                                {post.content}
                            </ReactMarkdown>
                        </ErrorBoundary>
                    </div>
                    <footer className="post-date" style={{ margin: '16px 0', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                        <time dateTime={post.date}>
                            {format(new Date(post.date), post.lang?.toUpperCase() === 'PL' ? "HH:mm · d MMM yyyy" : "h:mm a · MMM d, yyyy", {
                                locale: post.lang?.toUpperCase() === 'PL' ? pl : enUS
                            })}
                        </time>
                    </footer>
                </div>
            </article>

            <div className="disqus-container">
                <DiscussionEmbed
                    key={theme}
                    shortname={DISQUS_SHORTNAME}
                    config={disqusConfig}
                />
            </div>
        </main>
    );
};
