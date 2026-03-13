import React, { useContext } from 'react';
import { Sun, Moon } from 'lucide-react';
import { getAllPosts } from '../lib/posts';
import { PostItem } from './PostItem';
import { AppContext } from '../App';

export const Feed: React.FC = () => {
    const { theme, toggleTheme, language, setLanguage } = useContext(AppContext);

    // Get posts and filter by language
    const allPosts = getAllPosts();
    const posts = allPosts.filter(p => (p.lang?.toUpperCase() || 'ENG') === language);

    return (
        <main className="main-content">
            <header className="header">
                <h1
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    style={{ cursor: 'pointer' }}
                >
                    Latest Shouts
                </h1>
                <div className="header-actions">
                    <div className="lang-switcher">
                        <button
                            className={`lang-btn ${language === 'ENG' ? 'active' : ''}`}
                            onClick={() => setLanguage('ENG')}
                            aria-label="English"
                            title="English"
                        >
                            🇺🇸
                        </button>
                        <button
                            className={`lang-btn ${language === 'PL' ? 'active' : ''}`}
                            onClick={() => setLanguage('PL')}
                            aria-label="Polski"
                            title="Polski"
                        >
                            🇵🇱
                        </button>
                    </div>
                    <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>
            </header>
            <section className="feed" aria-label="Recent Shouters">
                {posts.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No posts found. Start writing in src/posts/
                    </div>
                ) : (
                    posts.map(post => <PostItem key={post.slug} post={post} />)
                )}
            </section>
        </main>
    );
};
