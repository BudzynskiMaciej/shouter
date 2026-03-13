import React, { useState, useRef, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { formatDistanceToNow } from 'date-fns';
import { enUS, pl } from 'date-fns/locale';
import { MessageCircle, Share, Copy } from 'lucide-react';
import { AppContext } from '../App';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { PostData } from '../lib/types';
import ErrorBoundary from './ErrorBoundary';

interface PostItemProps {
    post: PostData;
}

const FacebookIcon = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
);

const XIcon = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

const LinkedInIcon = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
);

declare global {
    interface Window {
        twttr: any;
    }
}

export const PostItem: React.FC<PostItemProps> = ({ post }) => {
    const { theme } = useContext(AppContext);
    const navigate = useNavigate();
    const [showShareMenu, setShowShareMenu] = useState(false);
    const [copyFeedback, setCopyFeedback] = useState(false);
    const shareMenuRef = useRef<HTMLDivElement>(null);

    const currentLocale = post.lang?.toUpperCase() === 'PL' ? pl : enUS;
    const dateFormatted = formatDistanceToNow(new Date(post.date), {
        addSuffix: true,
        locale: currentLocale
    });
    const postUrl = `${window.location.origin}${window.location.pathname}#/post/${post.slug}`;
    const shareText = `Check out this shout by ${post.author}: ${post.title}`;

    // Load Twitter widgets on mount or when post/theme changes
    useEffect(() => {
        if (window.twttr?.widgets) {
            window.twttr.widgets.load();
        }
    }, [post.content, theme]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (shareMenuRef.current && !shareMenuRef.current.contains(event.target as Node)) {
                setShowShareMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const openShareMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setShowShareMenu(prev => !prev);
    };

    const shareToFacebook = (e: React.MouseEvent) => {
        e.stopPropagation();
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`, '_blank');
        setShowShareMenu(false);
    };

    const shareToX = (e: React.MouseEvent) => {
        e.stopPropagation();
        window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(postUrl)}`, '_blank');
        setShowShareMenu(false);
    };

    const shareToLinkedIn = (e: React.MouseEvent) => {
        e.stopPropagation();
        window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(postUrl)}&title=${encodeURIComponent(post.title)}`, '_blank');
        setShowShareMenu(false);
    };

    const copyLink = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(postUrl);
        setCopyFeedback(true);
        setTimeout(() => { setCopyFeedback(false); setShowShareMenu(false); }, 1500);
    };

    const handleComment = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(`/post/${post.slug}`);
    };


    return (
        <article className="post">
            <img
                src={`https://budzynskimaciej.pl/img/favicon.svg`}
                alt={`Avatar of ${post.author}`}
                className="post-avatar"
                loading="lazy"
            />
            <div className="post-body">
                <Link to={`/post/${post.slug}`} className="post-link" aria-label={`Read shout: ${post.title}`}>
                    <header className="post-header">
                        <span className="post-author">{post.author}</span>
                        <span className="post-handle">@{post.nickname}</span>
                        <span className="post-dot">·</span>
                        <span className="post-date">{dateFormatted}</span>
                    </header>
                    <div className="post-content">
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
                                {post.content.includes('<iframe') || post.content.includes('twitter-tweet') || post.content.length <= 400
                                    ? post.content
                                    : `${post.content.substring(0, 400)}...`}
                            </ReactMarkdown>
                        </ErrorBoundary>
                    </div>
                </Link>
                <div className="post-actions">
                    {post.translationSlug && (
                        <Link
                            to={`/post/${post.translationSlug}`}
                            className="action-btn translate"
                            onClick={e => e.stopPropagation()}
                            title={post.lang === 'ENG' ? 'Read in Polish' : 'Read in English'}
                        >
                            <div className="action-icon">
                                <span className="translate-flag">
                                    {post.lang === 'ENG' ? '🇵🇱' : '🇺🇸'}
                                </span>
                            </div>
                            <span>{post.lang === 'ENG' ? 'PL' : 'ENG'}</span>
                        </Link>
                    )}
                    <button className="action-btn comment" onClick={handleComment}>
                        <div className="action-icon"><MessageCircle size={18} /></div>
                        <span>Reply</span>
                    </button>
                    <div className="share-wrapper" ref={shareMenuRef}>
                        <button className={`action-btn share ${showShareMenu ? 'active' : ''}`} onClick={openShareMenu}>
                            <div className="action-icon"><Share size={18} /></div>
                            <span>Share</span>
                        </button>
                        {showShareMenu && (
                            <div className="share-menu" onClick={e => e.stopPropagation()}>
                                <button className="share-option facebook" onClick={shareToFacebook}>
                                    <FacebookIcon /> Facebook
                                </button>
                                <button className="share-option x-twitter" onClick={shareToX}>
                                    <XIcon /> X (Twitter)
                                </button>
                                <button className="share-option linkedin" onClick={shareToLinkedIn}>
                                    <LinkedInIcon /> LinkedIn
                                </button>
                                <div className="share-divider" />
                                <button className="share-option copy" onClick={copyLink}>
                                    <Copy size={18} /> {copyFeedback ? '✓ Copied!' : 'Copy link'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
};
