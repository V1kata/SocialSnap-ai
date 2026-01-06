
import React, { useState } from 'react';
import { SocialContent, Platform } from '../types';
import { Button } from './Button';

interface PlatformCardProps {
  platform: Platform;
  content: SocialContent;
  onPostClick: () => void;
}

export const PlatformCard: React.FC<PlatformCardProps> = ({ platform, content, onPostClick }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const fullText = `${content.text}\n\n${content.hashtags.map(h => `#${h}`).join(' ')}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isInstagram = platform === Platform.INSTAGRAM;

  return (
    <div className={`p-6 rounded-2xl shadow-lg bg-white border ${isInstagram ? 'border-pink-100' : 'border-blue-100'} transition-transform hover:scale-[1.01]`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {isInstagram ? (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth="2" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" strokeWidth="2" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" strokeWidth="2" />
              </svg>
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </div>
          )}
          <h3 className="text-xl font-bold capitalize text-gray-800">{platform}</h3>
        </div>
        <Button variant="ghost" onClick={handleCopy} className="text-sm">
          {copied ? 'Copied!' : 'Copy Text'}
        </Button>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 mb-4 min-h-[120px] text-gray-700 leading-relaxed whitespace-pre-wrap">
        {content.text}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {content.hashtags.map((tag, idx) => (
          <span key={idx} className={`text-sm px-3 py-1 rounded-full font-medium ${isInstagram ? 'bg-pink-50 text-pink-600' : 'bg-blue-50 text-blue-600'}`}>
            #{tag}
          </span>
        ))}
      </div>

      <Button 
        variant={isInstagram ? 'secondary' : 'primary'} 
        className="w-full"
        onClick={onPostClick}
      >
        <span className="mr-2">Post to {platform}</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </Button>
    </div>
  );
};
