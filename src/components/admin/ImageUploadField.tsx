import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { uploadImageFile } from '../../lib/firebase';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: 'members' | 'committee' | 'activities' | 'gallery' | 'branding';
  placeholder?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  folder,
  placeholder = 'ছবির লিংক দিন অথবা আপলোড করুন',
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const downloadUrl = await uploadImageFile(file, folder);
      onChange(downloadUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Firebase Storage-এ ছবি আপলোড করা যায়নি। অনুগ্রহ করে ছবির URL ব্যবহার করুন।'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#252B27]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          maxLength={2048}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#E8F0E9] border border-[#D9E4DA] hover:bg-[#E2EDE3] text-[#075B3D] text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>
      {uploadError && <p className="text-xs text-red-700">{uploadError}</p>}
    </div>
  );
};
