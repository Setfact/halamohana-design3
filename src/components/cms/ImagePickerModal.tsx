import React, { useState, useRef } from 'react';
import { useCMSData } from '@/context/CMSDataContext';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { validateImageFile } from '@/lib/fileValidation';
import {
  Image as ImageIcon,
  Folder,
  Check,
  Upload,
  Link as LinkIcon,
  Search,
  AlertCircle,
  FileUp,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

interface ImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (imageUrl: string) => void;
  title?: string;
}

export const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  title = 'Pilih Aset Gambar dari Media Library',
}) => {
  const { mediaFiles, uploadImageFile } = useCMSData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'library' | 'upload' | 'url'>('library');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUrl, setSelectedUrl] = useState<string>('');
  const [customUrl, setCustomUrl] = useState<string>('');

  // Upload file state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string>('');
  const [uploadFolder, setUploadFolder] = useState('/images/New-Asset/Hotel');
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const imageFiles = mediaFiles.filter((f) => f.type === 'image');
  const folders = Array.from(new Set(imageFiles.map((f) => f.directory)));

  const filteredImages = imageFiles.filter((f) => {
    const matchesFolder = selectedFolder === 'all' || f.directory === selectedFolder;
    const matchesSearch =
      searchQuery === '' ||
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.directory.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  const handleConfirm = () => {
    let finalUrl = '';
    if (activeTab === 'url') {
      finalUrl = customUrl;
    } else if (activeTab === 'upload' && uploadPreview) {
      finalUrl = uploadPreview;
    } else {
      finalUrl = selectedUrl;
    }

    if (finalUrl) {
      onSelectImage(finalUrl);
      onClose();
    }
  };

  const handleFilePicked = (file: File) => {
    setUploadError('');
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || 'Berkas gambar tidak valid.');
      setUploadedFile(null);
      setUploadPreview('');
      return;
    }

    setUploadedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setUploadPreview(objectUrl);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFilePicked(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFilePicked(file);
  };

  const handleDirectUploadAndUse = async () => {
    if (!uploadedFile) return;
    setIsUploading(true);
    setUploadError('');
    try {
      const result = await uploadImageFile(uploadedFile, uploadFolder);
      toast.success(`Foto "${uploadedFile.name}" berhasil diupload dan disimpan ke Media Library.`);
      onSelectImage(result.url);
      // Reset state and close modal
      setUploadedFile(null);
      setUploadPreview('');
      setIsUploading(false);
      onClose();
    } catch (err: any) {
      setIsUploading(false);
      setUploadError(err?.message || 'Gagal mengupload gambar. Silakan coba kembali.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="2xl">
      <div className="space-y-4">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'library'
                ? 'border-[#7A152E] text-[#7A152E]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            Media Library ({imageFiles.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'upload'
                ? 'border-[#7A152E] text-[#7A152E]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="h-4 w-4" />
            Upload dari Komputer
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'url'
                ? 'border-[#7A152E] text-[#7A152E]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <LinkIcon className="h-4 w-4" />
            Input URL / Path Manual
          </button>
        </div>

        {/* TAB 1: MEDIA LIBRARY */}
        {activeTab === 'library' && (
          <div className="space-y-3">
            {/* Search and Folder filter bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari foto di library..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-8 pr-3 py-1.5 text-xs focus:border-[#7A152E] focus:outline-hidden"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedFolder('all')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    selectedFolder === 'all'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Semua ({imageFiles.length})
                </button>
                {folders.map((folder) => (
                  <button
                    key={folder}
                    type="button"
                    onClick={() => setSelectedFolder(folder)}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      selectedFolder === folder
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Folder className="h-3 w-3" />
                    {folder.replace('/images/', '').replace('New-Asset/', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-80 overflow-y-auto p-1 border border-slate-100 rounded-xl bg-slate-50/50">
              {filteredImages.length === 0 ? (
                <div className="col-span-full py-12 text-center text-slate-400 text-xs">
                  Tidak ada foto yang cocok dengan pencarian.
                </div>
              ) : (
                filteredImages.map((img) => {
                  const isSelected = selectedUrl === img.url;
                  return (
                    <div
                      key={img.id}
                      onClick={() => setSelectedUrl(img.url)}
                      className={`group relative aspect-square cursor-pointer overflow-hidden rounded-xl border-2 transition-all bg-white ${
                        isSelected
                          ? 'border-[#7A152E] ring-2 ring-[#7A152E]/30 scale-[0.98] shadow-md'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-end">
                        <p className="text-[11px] text-white font-medium truncate">{img.name}</p>
                        <p className="text-[9px] text-slate-300">
                          {img.size} {img.dimensions ? `• ${img.dimensions}` : ''}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#7A152E] text-white shadow-md">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD DARI KOMPUTER */}
        {activeTab === 'upload' && (
          <div className="space-y-4 py-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif"
              className="hidden"
              onChange={handleFileInputChange}
            />

            {!uploadedFile ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
                  isDragOver
                    ? 'border-[#7A152E] bg-rose-50/50 scale-[0.99]'
                    : 'border-slate-300 bg-slate-50 hover:border-[#7A152E] hover:bg-slate-100/70'
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100/80 text-[#7A152E] mb-3">
                  <FileUp className="h-7 w-7" />
                </div>
                <h4 className="text-sm font-bold text-slate-800">
                  Klik untuk Memilih Foto atau Tarik & Letakkan Berkas di Sini
                </h4>
                <p className="mt-1 text-xs text-slate-500 max-w-sm">
                  Mendukung format PNG, JPG/JPEG, WEBP, SVG, atau GIF dengan ukuran maksimal 5 MB.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  Pilih Berkas dari Komputer
                </Button>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative h-32 w-44 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <img
                      src={uploadPreview}
                      alt="Preview upload"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-1 right-1 rounded-full bg-emerald-600 p-1 text-white shadow-xs">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="flex-1 space-y-2 text-left w-full">
                    <div>
                      <p className="text-xs font-bold text-slate-800 truncate">{uploadedFile.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Ukuran: {(uploadedFile.size / 1024).toFixed(1)} KB • Tipe: {uploadedFile.type || 'Gambar'}
                      </p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Kategori / Folder Penyimpanan
                      </label>
                      <select
                        value={uploadFolder}
                        onChange={(e) => setUploadFolder(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-[#7A152E] focus:outline-hidden"
                      >
                        <option value="/images/New-Asset/Hotel">/images/New-Asset/Hotel (Fasilitas Hotel)</option>
                        <option value="/images/New-Asset/Mall Photo">/images/New-Asset/Mall Photo (Pekanbaru Xchange)</option>
                        <option value="/images/Gallery">/images/Gallery (Showcase Galeri)</option>
                        <option value="/images/News">/images/News (Siaran Pers & Berita)</option>
                        <option value="/images/logo">/images/logo (Logo & Identitas)</option>
                      </select>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setUploadedFile(null);
                          setUploadPreview('');
                        }}
                      >
                        Pilih Foto Lain
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        icon={<Check className="h-4 w-4" />}
                        onClick={handleDirectUploadAndUse}
                        disabled={isUploading}
                      >
                        {isUploading ? 'Menyimpan...' : 'Upload & Gunakan Sekarang'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: INPUT URL / PATH MANUAL */}
        {activeTab === 'url' && (
          <div className="py-4 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Path Lokal atau URL Gambar Online
              </label>
              <input
                type="text"
                placeholder="Contoh: /images/New-Asset/Hotel/Lobby.png atau https://images.unsplash.com/..."
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7A152E] focus:outline-hidden"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Masukkan path aset publik atau tautan gambar HTTPS langsung.
              </p>
            </div>

            {customUrl && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                <p className="text-xs text-slate-500 mb-2 font-medium">Pratinjau Gambar:</p>
                <img
                  src={customUrl}
                  alt="Preview"
                  onError={(e) => {
                    (e.target as HTMLElement).classList.add('opacity-40');
                  }}
                  className="mx-auto max-h-48 rounded-lg object-contain shadow-xs border border-slate-200"
                />
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-3">
          <p className="text-xs text-slate-500 truncate max-w-sm">
            {activeTab === 'url'
              ? customUrl
                ? `URL: ${customUrl.substring(0, 40)}...`
                : 'Masukkan URL gambar'
              : activeTab === 'upload'
              ? uploadedFile
                ? `Siap upload: ${uploadedFile.name}`
                : 'Pilih file dari komputer Anda'
              : selectedUrl
              ? `Terpilih: ${selectedUrl.substring(0, 40)}...`
              : 'Pilih salah satu gambar dari daftar'}
          </p>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            {activeTab === 'upload' && uploadedFile ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleDirectUploadAndUse}
                disabled={isUploading}
              >
                {isUploading ? 'Mengupload...' : 'Upload & Gunakan'}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirm}
                disabled={activeTab === 'url' ? !customUrl : !selectedUrl}
              >
                Gunakan Gambar
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
