'use client';
import { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';

interface Props {
  imageUrl: string | null;
  imageName: string;
  onSelect: (base64: string, mime: string, name: string, url: string) => void;
  onClear: () => void;
}

export default function ImageUpload({ imageUrl, imageName, onSelect, onClear }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const result = e.target?.result as string;
      const base64 = result.split(',')[1];
      onSelect(base64, file.type, file.name, result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  };

  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">Изображение</label>
      {imageUrl ? (
        <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl bg-gray-50">
          <img src={imageUrl} alt="preview" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-700 truncate">{imageName}</p>
            <p className="text-xs text-gray-400">Прикрепится ко всем постам</p>
          </div>
          <button onClick={onClear} className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 flex-shrink-0">
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          className="flex items-center gap-3 p-3 border border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
            <ImagePlus size={18} className="text-gray-400" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Нажми или перетащи картинку</p>
            <p className="text-xs text-gray-400">JPG, PNG, WEBP до 10 МБ</p>
          </div>
        </div>
      )}
      <input
        ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
    </div>
  );
}
