import type { PostData } from './types';

// Load all markdown files from the posts directory
const postFiles = import.meta.glob('../posts/*.md', { eager: true, query: '?raw', import: 'default' });

function parseFrontmatter(rawContent: string) {
    const match = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!match) return { data: {}, content: rawContent };

    const frontmatterStr = match[1];
    const content = match[2];

    const data: Record<string, string> = {};
    frontmatterStr.split(/\r?\n/).forEach(line => {
        const colonIdx = line.indexOf(':');
        if (colonIdx !== -1) {
            const key = line.slice(0, colonIdx).trim();
            const value = line.slice(colonIdx + 1).trim();
            data[key] = value.replace(/^['"](.*)['"]$/, '$1');
        }
    });

    return { data, content };
}

/** Derive lang and baseSlug from the filename.
 *  post.pl.md  → lang=PL, baseSlug=post
 *  post.md     → lang=ENG, baseSlug=post
 */
function inferLangAndBase(slug: string): { lang: 'PL' | 'ENG'; baseSlug: string } {
    if (slug.endsWith('.pl')) {
        return { lang: 'PL', baseSlug: slug.slice(0, -3) }; // remove ".pl"
    }
    return { lang: 'ENG', baseSlug: slug };
}

export function getAllPosts(): PostData[] {
    const posts: PostData[] = [];

    for (const path in postFiles) {
        const rawContent = postFiles[path] as string;
        const { data, content } = parseFrontmatter(rawContent);
        const slug = path.replace('../posts/', '').replace('.md', '');
        const { lang, baseSlug } = inferLangAndBase(slug);

        posts.push({
            slug,
            title: data.title || 'Untitled',
            author: data.author || 'Anonymous',
            nickname: data.nickname || (data.author ? data.author.toLowerCase().replace(/\s+/g, '') : 'anon'),
            date: data.date || new Date().toISOString(),
            lang,
            content,
            // will be filled in the second pass
            translationSlug: undefined,
        });

        // store baseSlug temporarily for cross-linking (using a cast to any)
        (posts[posts.length - 1] as any)._baseSlug = baseSlug;
    }

    // Second pass: cross-link translations by baseSlug
    const byBase: Record<string, { ENG?: string; PL?: string }> = {};
    for (const p of posts) {
        const base = (p as any)._baseSlug as string;
        if (!byBase[base]) byBase[base] = {};
        byBase[base][p.lang] = p.slug;
    }
    for (const p of posts) {
        const base = (p as any)._baseSlug as string;
        const otherLang = p.lang === 'ENG' ? 'PL' : 'ENG';
        p.translationSlug = byBase[base][otherLang];
        delete (p as any)._baseSlug;
    }

    // Sort by date descending
    return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(slug: string): PostData | undefined {
    const posts = getAllPosts();
    return posts.find((p) => p.slug === slug);
}
