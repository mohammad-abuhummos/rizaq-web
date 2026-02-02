import { useState, useEffect } from 'react';
import { Header } from '~/components/Header';
import { Link } from 'react-router';

export function meta() {
  return [
    { title: 'سياسة الاستخدام - رزق Rizik' },
    { name: 'description', content: 'سياسة استخدام تطبيق رزق - Rizik' },
  ];
}

function parseContent(text: string): { type: 'h2' | 'h3' | 'p'; text: string }[] {
  const lines = text.split('\n');
  const blocks: { type: 'h2' | 'h3' | 'p'; text: string }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) continue;
    const isSection = /^[\d٠-٩]+\.\s/.test(trimmed) || /^[\d٠-٩]+-[\d٠-٩]+\.\s/.test(trimmed) || /^[١٢٣٤٥٦٧٨٩٠]+\.\s/.test(trimmed);
    const isSubSection = /^[\d٠-٩]+\.[\d٠-٩]+\s/.test(trimmed) || /^[أ-د]\.\s/.test(trimmed) || /^[١٢٣٤٥٦٧٨٩٠]+\.\s/.test(trimmed);
    if (isSection && trimmed.length < 150) {
      blocks.push({ type: 'h2', text: trimmed });
    } else if (isSubSection && trimmed.length < 120) {
      blocks.push({ type: 'h3', text: trimmed });
    } else {
      blocks.push({ type: 'p', text: trimmed });
    }
  }
  return blocks;
}

export default function TermsPage() {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/legal/terms.txt')
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('Failed to load'))))
      .then(setContent)
      .catch(() => setError('تعذر تحميل المحتوى'))
      .finally(() => setLoading(false));
  }, []);

  const blocks = content ? parseContent(content) : [];

  return (
    <div className="min-h-screen bg-gray-50" style={{ direction: 'rtl' }}>
      <Header />
      <div className="max-w-3xl mx-auto px-4 py-8 pb-20">
        <div className="mb-8">
          <Link to="/" className="text-green-600 hover:text-green-700 font-semibold text-sm mb-4 inline-block">
            ← العودة للرئيسية
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">سياسة الاستخدام</h1>
          <p className="text-gray-500 text-sm">تطبيق رزق - Rizik · آخر تحديث: 27/01/2026</p>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700 text-center">
            {error}
          </div>
        )}

        {!loading && !error && (
          <article className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8 text-gray-900 dark:text-gray-900 dark:bg-white">
            <div className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-headings:dark:text-gray-900 prose-p:text-gray-800 prose-p:dark:text-gray-800 prose-p:leading-relaxed">
              {blocks.map((block, i) => {
                if (block.type === 'h2') {
                  return <h2 key={i} className="text-xl mt-8 mb-3 text-green-800 dark:text-green-800 first:mt-0">{block.text}</h2>;
                }
                if (block.type === 'h3') {
                  return <h3 key={i} className="text-lg mt-6 mb-2 text-gray-800 dark:text-gray-800">{block.text}</h3>;
                }
                return <p key={i} className="mb-4 text-gray-800 dark:text-gray-800">{block.text}</p>;
              })}
            </div>
          </article>
        )}

        <div className="mt-8 flex gap-4">
          <Link to="/privacy-policy" className="px-5 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700">
            سياسة الخصوصية
          </Link>
          <Link to="/" className="px-5 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
