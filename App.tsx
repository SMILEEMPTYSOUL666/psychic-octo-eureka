import React, { useState, useCallback, useRef } from 'react';
import { AppState, HeadshotStyle, GenerationResult } from './types';
import { HEADSHOT_STYLES, SUGGESTED_EDITS } from './constants';
import { geminiService } from './services/geminiService';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>('IDLE');
  const [selectedStyle, setSelectedStyle] = useState<HeadshotStyle | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setResult({
          originalImage: base64,
          generatedImage: '',
          currentImage: base64,
          style: null
        });
        setState('IDLE');
      };
      reader.readAsDataURL(file);
    }
  };

  const generateHeadshot = async () => {
    if (!result?.originalImage || !selectedStyle) return;
    
    setState('GENERATING');
    setError(null);
    
    try {
      const generated = await geminiService.generateHeadshot(
        result.originalImage, 
        selectedStyle.prompt
      );
      setResult(prev => prev ? ({
        ...prev,
        generatedImage: generated,
        currentImage: generated,
        style: selectedStyle
      }) : null);
      setState('RESULT');
    } catch (err: any) {
      setError(err.message || 'Something went wrong during generation.');
      setState('IDLE');
    }
  };

  const handleEdit = async (e?: React.FormEvent, promptOverride?: string) => {
    if (e) e.preventDefault();
    const promptToUse = promptOverride || editPrompt;

    if (!promptToUse.trim() || !result?.currentImage) return;

    setState('EDITING');
    setError(null);

    try {
      const edited = await geminiService.editImage(result.currentImage, promptToUse);
      setResult(prev => prev ? ({ ...prev, currentImage: edited }) : null);
      if (!promptOverride) setEditPrompt('');
      setState('RESULT');
    } catch (err: any) {
      setError(err.message || 'Failed to edit image.');
      setState('RESULT');
    }
  };

  const handleUpscale = async () => {
    if (!result?.currentImage) return;

    // Check for API key for Pro model
    // Use type assertion to avoid conflicts with global type definitions
    const aiStudio = (window as any).aistudio;
    if (aiStudio) {
      const hasKey = await aiStudio.hasSelectedApiKey();
      if (!hasKey) {
        try {
          await aiStudio.openSelectKey();
          // Assuming successful selection if promise resolves
        } catch (e) {
          setError("API Key selection failed or cancelled.");
          return;
        }
      }
    }

    setState('EDITING');
    setError(null);

    try {
      const upscaled = await geminiService.upscaleImage(result.currentImage);
      setResult(prev => prev ? ({ ...prev, currentImage: upscaled }) : null);
      setState('RESULT');
    } catch (err: any) {
      setError(err.message || 'Failed to upscale image. Ensure you have a valid paid API key selected.');
      setState('RESULT');
    }
  };

  const revertToOriginal = () => {
    if (result && result.generatedImage) {
      setResult({ ...result, currentImage: result.generatedImage });
    }
  };

  const reset = () => {
    setResult(null);
    setSelectedStyle(null);
    setState('IDLE');
    setError(null);
    setEditPrompt('');
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 py-4">
        <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2" onClick={reset} style={{ cursor: 'pointer' }}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="text-white h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">AI Headshot Pro</h1>
          </div>
          {result && (
             <Button variant="outline" onClick={reset} className="text-sm px-4 py-2">Start Over</Button>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 mt-8">
        {!result && (
          <section className="text-center py-12 md:py-24">
            <h2 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 leading-tight">
              Get Professional Headshots <br/> 
              <span className="text-indigo-600">Without the Studio Price.</span>
            </h2>
            <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
              Transform your casual selfies into studio-quality professional portraits for LinkedIn, 
              resumes, and company profiles in seconds.
            </p>
            
            <div className="flex flex-col items-center gap-4">
               <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden" 
              />
              <Button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto h-14 text-lg px-10"
              >
                Upload Your Selfie
              </Button>
              <p className="text-sm text-slate-500">Supports PNG, JPG (Max 5MB)</p>
            </div>

            <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 opacity-80 grayscale hover:grayscale-0 transition-all duration-500">
               {HEADSHOT_STYLES.map(style => (
                 <div key={style.id} className="rounded-2xl overflow-hidden shadow-sm aspect-square">
                    <img src={style.previewUrl} alt={style.name} className="w-full h-full object-cover" />
                 </div>
               ))}
            </div>
          </section>
        )}

        {result && state !== 'GENERATING' && !result.generatedImage && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid md:grid-cols-2 gap-12 items-start">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-6">1. Your Photo</h3>
                <div className="bg-white p-2 rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                  <img src={result.originalImage} alt="Original" className="w-full aspect-[4/5] object-cover rounded-2xl" />
                </div>
                <div className="mt-4 flex justify-center">
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()}>Change Photo</Button>
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-6">2. Select Style</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {HEADSHOT_STYLES.map(style => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style)}
                      className={`group relative text-left p-4 rounded-2xl border-2 transition-all duration-200 ${
                        selectedStyle?.id === style.id 
                        ? 'border-indigo-600 bg-indigo-50/50' 
                        : 'border-slate-100 bg-white hover:border-indigo-200'
                      }`}
                    >
                      <div className="aspect-square rounded-xl mb-3 overflow-hidden">
                        <img src={style.previewUrl} alt={style.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                      </div>
                      <h4 className="font-bold text-slate-900">{style.name}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2">{style.description}</p>
                      {selectedStyle?.id === style.id && (
                        <div className="absolute top-2 right-2 bg-indigo-600 text-white rounded-full p-1">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="mt-10">
                  <Button 
                    variant="primary" 
                    className="w-full py-4 text-xl"
                    disabled={!selectedStyle}
                    onClick={generateHeadshot}
                  >
                    Generate My Headshot
                  </Button>
                  {error && <p className="mt-4 text-red-500 text-center font-medium">{error}</p>}
                </div>
              </div>
            </div>
          </section>
        )}

        {state === 'GENERATING' && (
          <section className="py-24 text-center animate-pulse">
            <div className="relative inline-block mb-10">
               <div className="w-48 h-48 bg-indigo-100 rounded-full flex items-center justify-center animate-spin duration-[3000ms] border-4 border-dashed border-indigo-500"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="h-16 w-16 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
               </div>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Crafting Your Masterpiece...</h2>
            <p className="text-slate-500 text-lg">Retouching skin, adjusting lighting, and perfecting backgrounds.</p>
          </section>
        )}

        {(state === 'RESULT' || state === 'EDITING') && result?.currentImage && (
          <section className="grid lg:grid-cols-3 gap-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="lg:col-span-2">
               <div className="bg-white p-4 rounded-3xl shadow-2xl border border-slate-100 overflow-hidden relative group">
                  <img src={result.currentImage} alt="Result" className="w-full aspect-[4/5] object-cover rounded-2xl" />
                  
                  {state === 'EDITING' && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-20">
                      <div className="flex flex-col items-center gap-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-600"></div>
                        <span className="font-bold text-indigo-900">Applying AI Edits...</span>
                      </div>
                    </div>
                  )}

                  <div className="absolute bottom-8 right-8 flex gap-3">
                    {result.currentImage !== result.generatedImage && (
                       <button
                        onClick={revertToOriginal}
                        className="bg-white/90 backdrop-blur text-slate-700 px-6 py-3 rounded-full font-bold shadow-xl hover:scale-105 transition-transform flex items-center gap-2"
                       >
                         <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                         </svg>
                         Revert
                       </button>
                    )}
                    <a 
                      href={result.currentImage} 
                      download="my-ai-headshot.png"
                      className="bg-indigo-600/90 backdrop-blur text-white px-6 py-3 rounded-full font-bold shadow-xl hover:scale-105 transition-transform flex items-center gap-2"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download
                    </a>
                  </div>
               </div>
            </div>

            <div className="flex flex-col gap-8">
              <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <svg className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Refine & Edit
                </h3>
                
                {/* Upscale Option */}
                <div className="mb-6 pb-6 border-b border-slate-700">
                    <Button 
                      onClick={handleUpscale} 
                      disabled={state === 'EDITING'}
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-orange-900/20"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Upscale to 4K Quality
                    </Button>
                </div>

                <div className="mb-4">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Quick Refinements</label>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_EDITS.map((edit) => (
                      <button
                        key={edit}
                        onClick={() => setEditPrompt(edit)}
                        className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-full border border-slate-700 transition-colors"
                      >
                        {edit}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleEdit} className="space-y-4">
                  <textarea
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="Describe specific changes (e.g. 'Make me look more muscular', 'Slim the face')..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all resize-none h-24 text-sm"
                  />
                  <Button 
                    type="submit" 
                    variant="primary" 
                    className="w-full"
                    disabled={!editPrompt.trim() || state === 'EDITING'}
                    isLoading={state === 'EDITING'}
                  >
                    Apply Changes
                  </Button>
                </form>
                {error && <p className="mt-4 text-red-400 text-sm font-medium">{error}</p>}
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h4 className="font-bold text-slate-900 mb-4">Sharing Options</h4>
                <div className="grid grid-cols-2 gap-3">
                   <Button variant="outline" className="text-sm">Copy Link</Button>
                   <Button variant="outline" className="text-sm">Post to LinkedIn</Button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-20 border-t border-slate-200 py-10 text-center">
        <p className="text-slate-500 text-sm">
          © 2025 AI Headshot Pro. Powered by Gemini 2.5 Flash Image & Gemini 3 Pro.
        </p>
      </footer>
    </div>
  );
};

export default App;