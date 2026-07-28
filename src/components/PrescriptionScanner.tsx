import React, { useState } from 'react';
import { Camera, Upload, Sparkles, CheckCircle, AlertCircle, FileText, ShoppingBag, ArrowRight, Loader2, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { uploadPrescriptionToDB } from '../lib/supabase';
import { triggerHaptic } from '../lib/telegram';

export const PrescriptionScanner: React.FC = () => {
  const { userProfile, products, addToCart, setActiveTab } = useStore();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Image file size must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      setScanResult(null);
      setError(null);
      runPrescriptionAnalysis(base64);
    };
    reader.readAsDataURL(file);
  };

  const runPrescriptionAnalysis = async (base64Image: string) => {
    setIsScanning(true);
    triggerHaptic('medium');

    try {
      const response = await fetch('/api/gemini/analyze-prescription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64Image }),
      });

      const data = await response.json();

      if (data.success && data.analysis) {
        triggerHaptic('success');
        setScanResult(data.analysis);

        // Upload prescription record to database
        if (userProfile?.telegram_id) {
          uploadPrescriptionToDB({
            user_id: userProfile.telegram_id,
            image_url: base64Image.slice(0, 100), // truncated sample or storage path
            status: 'verified',
            pharmacist_notes: 'Analyzed via Bonem Gemini Vision AI',
          });
        }
      } else {
        throw new Error(data.error || 'Prescription image analysis failed');
      }
    } catch (err: unknown) {
      triggerHaptic('error');
      const msg = err instanceof Error ? err.message : 'Error scanning prescription';
      setError(msg);
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-[#00A651]/10 text-[#00A651] flex items-center justify-center font-bold">
          <Camera className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-base">AI Prescription Scanner</h3>
          <p className="text-xs text-slate-500 font-medium">Upload prescription photo for automatic medicine extraction</p>
        </div>
      </div>

      {!imagePreview ? (
        <label className="border-2 border-dashed border-slate-200 hover:border-[#00A651] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-slate-50 hover:bg-emerald-50/40 transition-all group">
          <Upload className="w-8 h-8 text-slate-400 group-hover:text-[#00A651] mb-2 transition-colors" />
          <span className="text-xs font-bold text-slate-700 group-hover:text-[#00A651] mb-1">
            Take Photo or Upload Prescription
          </span>
          <span className="text-[10px] text-slate-400">JPG, PNG, WEBP up to 10MB</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageChange}
            className="hidden"
          />
        </label>
      ) : (
        <div className="space-y-4">
          <div className="relative w-full aspect-16/9 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
            <img src={imagePreview} alt="Prescription" className="w-full h-full object-cover opacity-90" />
            <button
              onClick={() => {
                setImagePreview(null);
                setScanResult(null);
              }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/80 text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isScanning && (
            <div className="flex items-center justify-center gap-2 p-4 bg-emerald-50 text-[#00A651] rounded-2xl font-bold text-xs animate-pulse border border-emerald-200">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Scanning doctor handwriting with Gemini Vision AI...</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-50 text-rose-700 rounded-2xl text-xs font-medium border border-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {scanResult && (
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00A651] uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                Prescription Analysis Report
              </div>
              <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans bg-white p-3 rounded-xl border border-slate-200/80">
                {scanResult}
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => {
                    triggerHaptic('medium');
                    setActiveTab('catalog');
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#00A651] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-[#00A651]/20 hover:bg-[#008c44]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Browse Matching Medicines</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
