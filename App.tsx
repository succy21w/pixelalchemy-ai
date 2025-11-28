import React, { useState, useRef, useEffect } from 'react';
import { editImageWithGemini, fileToBase64 } from './services/geminiService';
import { LoadingState } from './types';

// Icons
const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
  </svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M12 12.75l-4.5-4.5m4.5 4.5 4.5-4.5M12 12.75V3" />
  </svg>
);

const AlertIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-yellow-500">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
  </svg>
);

export default function App() {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("");
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit check
        setErrorMessage("File is too large. Please upload an image under 5MB.");
        return;
      }
      try {
        setErrorMessage(null);
        setResultImage(null); // Clear previous result
        const base64 = await fileToBase64(file);
        setSourceImage(base64);
      } catch (e) {
        setErrorMessage("Failed to process image.");
      }
    }
  };

  const handleGenerate = async () => {
    if (!sourceImage || !prompt.trim()) return;

    setStatus(LoadingState.GENERATING);
    setErrorMessage(null);

    try {
      const result = await editImageWithGemini(sourceImage, prompt);
      setResultImage(result);
      setStatus(LoadingState.SUCCESS);
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e.message || "Something went wrong during generation.");
      setStatus(LoadingState.ERROR);
    }
  };

  const handleDownload = () => {
    if (resultImage) {
      const link = document.createElement('a');
      link.href = resultImage;
      link.download = `pixel-alchemy-edit-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetAll = () => {
    setSourceImage(null);
    setResultImage(null);
    setPrompt("");
    setStatus(LoadingState.IDLE);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="w-full flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <SparklesIcon />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200">
              PixelAlchemy AI
            </h1>
            <p className="text-xs text-slate-400">Powered by Gemini 2.5</p>
          </div>
        </div>
        <div className="flex gap-2">
            <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded text-slate-400 border border-slate-700">v1.0.0</span>
        </div>
      </header>

      <main className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 flex-grow">
        
        {/* LEFT COLUMN: Controls & Input */}
        <div className="flex flex-col gap-6">
          
          {/* Instructions Box */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-sm text-slate-300">
            <div className="flex items-center gap-2 mb-2 font-semibold text-slate-200">
               <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-xs">1</span>
               Upload Source Image
            </div>
            <p className="text-slate-400 text-xs ml-7 mb-4">
              Select a clear, high-quality image you want to modify.
            </p>

            <div 
              className={`border-2 border-dashed rounded-xl transition-all duration-200 h-64 flex flex-col items-center justify-center cursor-pointer relative overflow-hidden group
                ${sourceImage ? 'border-indigo-500/50 bg-slate-900' : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800'}
              `}
              onClick={() => !sourceImage && fileInputRef.current?.click()}
            >
              {sourceImage ? (
                <>
                  <img 
                    src={sourceImage} 
                    alt="Source" 
                    className="h-full w-full object-contain p-2" 
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                     <button 
                       onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                       className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                     >
                       Change
                     </button>
                     <button 
                        onClick={(e) => { e.stopPropagation(); resetAll(); }}
                        className="bg-red-500/20 hover:bg-red-500/40 text-red-200 px-4 py-2 rounded-lg text-sm font-medium"
                     >
                       Remove
                     </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <UploadIcon />
                  <span className="mt-2 font-medium">Click to upload image</span>
                  <span className="text-xs text-slate-500 mt-1">JPG, PNG up to 5MB</span>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/png, image/jpeg, image/webp" 
              />
            </div>
          </div>

          {/* Prompt Box */}
          <div className={`bg-slate-800/50 border border-slate-700 rounded-xl p-4 transition-opacity duration-300 ${!sourceImage ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
            <div className="flex items-center gap-2 mb-2 font-semibold text-slate-200">
               <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-xs">2</span>
               Describe the Change
            </div>
            
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., Make the sky blue, add sunglasses to the cat, change the text '26' to '28'..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-32"
            />
             <div className="mt-2 text-xs text-yellow-500/80 flex gap-1 items-start">
               <AlertIcon />
               <span>Disclaimer: Do not use this tool to produce illegal content, forge documents, or infringe on copyrights. AI generation is approximate.</span>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleGenerate}
            disabled={!sourceImage || !prompt.trim() || status === LoadingState.GENERATING}
            className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all duration-200
              ${(!sourceImage || !prompt.trim()) 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/25 active:scale-[0.98]'
              }
            `}
          >
            {status === LoadingState.GENERATING ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Processing...
              </>
            ) : (
              <>
                <SparklesIcon />
                Generate Edit
              </>
            )}
          </button>
          
          {errorMessage && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-lg text-sm text-center animate-pulse">
              {errorMessage}
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Result */}
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-2 mb-4 font-semibold text-slate-200">
               <span className="w-5 h-5 rounded-full bg-green-500/20 text-green-300 flex items-center justify-center text-xs">3</span>
               Result
          </div>
          
          <div className="flex-grow bg-slate-900/50 border border-slate-800 rounded-xl relative overflow-hidden flex items-center justify-center min-h-[400px]">
            {status === LoadingState.IDLE && !resultImage && (
              <div className="text-slate-600 text-center p-8">
                <p>The magic happens here.</p>
                <p className="text-sm mt-2">Upload an image and prompt to see results.</p>
              </div>
            )}

            {status === LoadingState.GENERATING && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 z-10">
                 <div className="relative w-24 h-24">
                   <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full"></div>
                   <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                 </div>
                 <p className="mt-6 text-indigo-300 font-medium animate-pulse">Gemini is reimagining your image...</p>
                 <p className="text-slate-500 text-xs mt-2">This may take 10-20 seconds</p>
              </div>
            )}

            {resultImage && (
              <div className="relative w-full h-full p-4 flex flex-col">
                <div className="flex-grow flex items-center justify-center relative">
                   <img 
                    src={resultImage} 
                    alt="Generated Result" 
                    className="max-h-full max-w-full rounded-lg shadow-2xl border border-slate-700 object-contain"
                  />
                </div>
                
                <div className="mt-4 flex gap-3 justify-center">
                  <button 
                    onClick={handleDownload}
                    className="bg-green-600 hover:bg-green-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-green-900/20"
                  >
                    <DownloadIcon />
                    Download Result
                  </button>
                  <button 
                    onClick={() => setResultImage(null)}
                    className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
