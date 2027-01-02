import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Code2 } from 'lucide-react';
import { useData } from '../context/DataContext';

export const ApiDocsPage: React.FC = () => {
  const { referrals, categories, stats } = useData();
  const [activeTab, setActiveTab] = useState<'referrals' | 'categories' | 'stats'>('referrals');
  const [copied, setCopied] = useState(false);

  const rawGithubBase = 'https://raw.githubusercontent.com/Saketkesar/refersleet/main/generated';

  const endpoints = {
    referrals: {
      title: 'Referrals API',
      url: `${rawGithubBase}/referrals.json`,
      localUrl: '/api/referrals.json',
      data: referrals
    },
    categories: {
      title: 'Categories API',
      url: `${rawGithubBase}/categories.json`,
      localUrl: '/api/categories.json',
      data: categories
    },
    stats: {
      title: 'Platform Statistics API',
      url: `${rawGithubBase}/stats.json`,
      localUrl: '/api/stats.json',
      data: stats
    }
  };

  const currentEndpoint = endpoints[activeTab];
  const responseJson = JSON.stringify(currentEndpoint.data, null, 2);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10 bg-page">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="text-sm text-muted font-mono">
          refersleet / developer / api
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink font-heading">
          Public JSON Data Feeds
        </h1>
        <p className="text-sm sm:text-sm text-soft leading-relaxed max-w-2xl">
          Direct, zero-auth raw JSON feeds hosted directly on GitHub and CDN. Ideal for bots, browser extensions, aggregators, and fintech apps.
        </p>
      </div>

      {/* Real Live Endpoint Card */}
      <div className="p-5 bg-panel border border-line rounded-xl space-y-3 ">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-sm font-bold text-muted  font-mono ">
              Live GitHub CDN Endpoint
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono font-bold text-ok bg-ok-tint px-2 py-0.5 rounded">
                GET
              </span>
              <code className="text-sm font-mono text-ink break-all select-all">
                {currentEndpoint.url}
              </code>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={currentEndpoint.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary px-3 py-1.5 text-sm font-medium inline-flex items-center gap-1"
            >
              <span>Open in Browser</span>
              <ExternalLink className="w-3 h-3 text-muted" />
            </a>

            <button
              onClick={() => handleCopy(currentEndpoint.url)}
              className="btn btn-primary px-3 py-1.5 text-sm font-medium inline-flex items-center gap-1 "
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy URL'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Code Examples */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-ink">
          How to Fetch (JavaScript)
        </h3>
        <pre className="p-4 bg-ink text-muted rounded-xl font-mono text-sm overflow-x-auto leading-relaxed">
{`// Fetch live verified referrals from Refersleet
const res = await fetch("${currentEndpoint.url}");
const data = await res.json();
console.log(data);`}
        </pre>
      </div>

      {/* Interactive JSON Viewer */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-line pb-2">
          <div className="flex items-center gap-1.5 text-sm">
            <button
              onClick={() => setActiveTab('referrals')}
              className={`px-3 py-1 rounded-md font-mono transition-colors ${
                activeTab === 'referrals'
                  ? 'bg-ink text-page font-semibold'
                  : 'text-soft hover:bg-panel'
              }`}
            >
              referrals.json
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`px-3 py-1 rounded-md font-mono transition-colors ${
                activeTab === 'categories'
                  ? 'bg-ink text-page font-semibold'
                  : 'text-soft hover:bg-panel'
              }`}
            >
              categories.json
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`px-3 py-1 rounded-md font-mono transition-colors ${
                activeTab === 'stats'
                  ? 'bg-ink text-page font-semibold'
                  : 'text-soft hover:bg-panel'
              }`}
            >
              stats.json
            </button>
          </div>

          <button
            onClick={() => handleCopy(responseJson)}
            className="text-sm text-muted hover:text-ink flex items-center gap-1 font-mono"
          >
            <Copy className="w-3 h-3" />
            <span>Copy JSON</span>
          </button>
        </div>

        <pre className="p-4 bg-panel border border-line rounded-xl font-mono text-xs text-ink h-96 overflow-y-auto leading-relaxed select-all">
          {responseJson}
        </pre>
      </div>

    </div>
  );
};
