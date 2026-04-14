import React, { useState, useRef } from 'react';
import { auth, db, collection, addDoc, serverTimestamp, OperationType, handleFirestoreError } from '../firebase';
import { Upload, Image as ImageIcon, X } from 'lucide-react';

interface UploadScreenProps {
  onSuccess: () => void;
}

export default function UploadScreen({ onSuccess }: UploadScreenProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (base64Str: string, maxWidth = 1000, maxHeight = 1000, quality = 0.6): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setProcessing(true);
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        // Compress image before setting it as preview/upload target
        const compressed = await compressImage(base64);
        setPreview(compressed);
        setProcessing(false);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!preview || !prompt || !auth.currentUser) return;

    setUploading(true);
    try {
      await addDoc(collection(db, 'photos'), {
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        imageUrl: preview, // Storing as Base64 for simplicity in this demo
        prompt: prompt,
        createdAt: serverTimestamp()
      });
      setFile(null);
      setPreview(null);
      setPrompt('');
      onSuccess();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'photos');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="pb-20 pt-4 px-4 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Add Photo</h1>
      
      <div className="space-y-4">
        <div 
          onClick={() => !processing && fileInputRef.current?.click()}
          className="aspect-square w-full border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all relative overflow-hidden"
        >
          {processing ? (
            <div className="flex flex-col items-center space-y-2">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
              <p className="text-sm text-gray-500">Processing...</p>
            </div>
          ) : preview ? (
            <>
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              <button 
                onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null); }}
                className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/70"
              >
                <X size={20} />
              </button>
            </>
          ) : (
            <>
              <Upload size={48} className="text-gray-400 mb-2" />
              <p className="text-gray-500 font-medium">Click to upload from gallery</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 1MB</p>
            </>
          )}
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Prompt / Description</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="What's happening in this photo?"
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none min-h-[100px]"
          />
        </div>

        <button
          onClick={handleUpload}
          disabled={!preview || !prompt || uploading || processing}
          className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-200"
        >
          {uploading ? 'Uploading...' : processing ? 'Processing Image...' : 'Share Photo'}
        </button>
      </div>
    </div>
  );
}
