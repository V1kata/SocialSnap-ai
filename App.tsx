
import React, { useState, useCallback, useRef } from 'react';
import { Button } from './components/Button';
import { PlatformCard } from './components/PlatformCard';
import { ImageFile, AnalysisResult, Platform } from './types';
import { analyzeImage } from './services/geminiService';

const App: React.FC = () => {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setImage({
          base64: base64,
          preview: reader.result as string,
          mimeType: file.type
        });
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeImage(image.base64, image.mimeType);
      setResult(analysis);
    } catch (err: any) {
      console.error(err);
      setError("Failed to analyze image. Please check your API key and network connection.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePostRedirect = (platform: Platform) => {
    const urls = {
      [Platform.INSTAGRAM]: 'https://www.instagram.com',
      [Platform.FACEBOOK]: 'https://www.facebook.com'
    };
    
    // Copy content again just to be sure
    const content = result?.[platform];
    if (content) {
      const fullText = `${content.text}\n\n${content.hashtags.map(h => `#${h}`).join(' ')}`;
      navigator.clipboard.writeText(fullText);
      alert(`${platform} website will open now. We've copied your generated text to your clipboard. You can paste it when you upload your photo!`);
      window.open(urls[platform], '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 py-4 px-6 mb-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              SocialSnap AI
            </h1>
          </div>
          <div className="hidden sm:block text-slate-500 font-medium">
            Analyze. Generate. Share.
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Input */}
          <section className="space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
              <h2 className="text-xl font-bold mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mr-3 text-sm">1</span>
                Choose your image
              </h2>

              {!image ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-slate-400 group-hover:text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <p className="text-slate-600 font-medium">Click to upload or drag & drop</p>
                  <p className="text-slate-400 text-sm mt-1">PNG, JPG or WebP (max 10MB)</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative rounded-2xl overflow-hidden group border border-slate-200">
                    <img src={image.preview} alt="Upload preview" className="w-full h-80 object-cover" />
                    <button 
                      onClick={reset}
                      className="absolute top-4 right-4 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg text-slate-600 hover:text-red-600 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <Button 
                    className="w-full py-4 text-lg" 
                    onClick={handleAnalyze} 
                    isLoading={loading}
                    disabled={loading || !!result}
                  >
                    {result ? "Analyzed ✓" : "Generate Captions"}
                  </Button>
                </div>
              )}

              {error && (
                <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-start">
                  <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-medium">{error}</span>
                </div>
              )}
            </div>

            {result && (
              <div className="bg-indigo-600 p-8 rounded-3xl shadow-xl text-white overflow-hidden relative">
                <div className="relative z-10">
                  <h3 className="text-lg font-bold mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Image Insight
                  </h3>
                  <p className="text-indigo-100 leading-relaxed italic">
                    "{result.description}"
                  </p>
                </div>
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
              </div>
            )}
          </section>

          {/* Right Column: Results */}
          <section className="space-y-6">
            {!result && !loading && (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 bg-white/50 border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-600 mb-2">Ready to Boost Your Post?</h3>
                <p className="max-w-xs">Upload an image and we'll generate the perfect captions and hashtags using AI.</p>
              </div>
            )}

            {loading && (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-3xl p-12 shadow-xl border border-slate-100">
                <div className="relative mb-8">
                  <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Analyzing Your Image</h3>
                <p className="text-slate-500 text-center max-w-sm">Our AI is crafting the perfect captions for your social media. This usually takes 3-5 seconds.</p>
              </div>
            )}

            {result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                 <h2 className="text-xl font-bold mb-2 flex items-center">
                  <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mr-3 text-sm">2</span>
                  Generated Content
                </h2>
                
                <PlatformCard 
                  platform={Platform.INSTAGRAM} 
                  content={result.instagram} 
                  onPostClick={() => handlePostRedirect(Platform.INSTAGRAM)}
                />
                
                <PlatformCard 
                  platform={Platform.FACEBOOK} 
                  content={result.facebook} 
                  onPostClick={() => handlePostRedirect(Platform.FACEBOOK)}
                />
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 border-t border-slate-200 py-12 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-slate-500 font-medium">Built with Gemini 3 Pro Vision</p>
          <p className="text-slate-400 text-sm mt-2">Crafted for creators who want to stand out.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
