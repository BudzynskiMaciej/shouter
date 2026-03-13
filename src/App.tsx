import { useState, useEffect, createContext, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

const Feed = lazy(() => import('./components/Feed').then(m => ({ default: m.Feed })));
const PostView = lazy(() => import('./components/PostView').then(m => ({ default: m.PostView })));

export const AppContext = createContext({
  theme: 'dark',
  toggleTheme: () => { },
  language: 'ENG',
  setLanguage: (_lang: string) => { }
});

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'ENG';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language.toLowerCase() === 'pl' ? 'pl' : 'en';
  }, [language]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <AppContext.Provider value={{ theme, toggleTheme, language, setLanguage }}>
      <Router>
        <div className="app-container">
          <Suspense fallback={<div className="main-content" style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>}>
            <Routes>
              <Route path="/" element={<Feed />} />
              <Route path="/post/:slug" element={<PostView />} />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </AppContext.Provider>
  );
}

export default App;
