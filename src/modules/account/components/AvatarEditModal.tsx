import React, { useRef, useState } from 'react';
import { Camera, Trash2, Upload, X } from 'lucide-react';
import { Avatar } from '../../../components/ui/Avatar';
import { ImageCropModal } from '../../../components/ui/ImageCropModal';
import { showToast } from '../../../utils/alert';

interface AvatarEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl?: string | null;
  name?: string;
  onSaveAvatar: (file: File) => Promise<void>;
  onDeleteAvatar: () => Promise<boolean>;
}

export const AvatarEditModal: React.FC<AvatarEditModalProps> = ({
  isOpen,
  onClose,
  currentAvatarUrl,
  name,
  onSaveAvatar,
  onDeleteAvatar,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (busy) return;
    setSelectedFile(null);
    onClose();
  };

  const chooseFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast.error('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast.error('Ảnh đại diện tối đa 5 MB.');
      return;
    }
    setSelectedFile(file);
  };

  const save = async (file: File) => {
    setBusy(true);
    try {
      await onSaveAvatar(file);
      setSelectedFile(null);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      if (await onDeleteAvatar()) closeAfterDelete();
    } finally {
      setBusy(false);
    }
  };

  const closeAfterDelete = () => {
    setSelectedFile(null);
    onClose();
  };

  return (
    <>
      {isOpen && !selectedFile && (
        <div role="dialog" aria-modal="true" aria-label="Ảnh đại diện hiện tại" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#00F0FF]/30 bg-white p-5 shadow-[0_0_32px_rgba(0,240,255,0.15)] dark:bg-[#0d1224] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><Camera size={20} className="text-[#00A6FF] dark:text-[#00F0FF]" /> Ảnh đại diện hiện tại</h2>
              <button type="button" onClick={close} disabled={busy} aria-label="Đóng" className="grid min-h-11 min-w-11 place-items-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"><X size={18} /></button>
            </div>
            <div className="mt-5 flex flex-col items-center gap-5 text-center">
              <Avatar src={currentAvatarUrl} name={name} alt="Ảnh đại diện hiện tại" size="2xl" shape="circle" loading="eager" className="h-32 w-32 border-2 border-[#00F0FF] text-3xl" />
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={chooseFile} />
              <div className="flex w-full flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1765c1] px-4 py-2 text-sm font-bold text-white hover:bg-[#12529f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1765c1] dark:bg-[#00F0FF] dark:text-[#07111f] dark:hover:bg-cyan-300 dark:focus-visible:outline-[#00F0FF] disabled:opacity-50"><Upload size={17} /> Chọn ảnh mới</button>
                {currentAvatarUrl && <button type="button" onClick={() => void remove()} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-rose-500 hover:bg-rose-500/10 disabled:opacity-50"><Trash2 size={16} /> Gỡ ảnh đại diện</button>}
              </div>
            </div>
          </div>
        </div>
      )}
      <ImageCropModal isOpen={isOpen && Boolean(selectedFile)} imageFile={selectedFile} onClose={() => setSelectedFile(null)} onCropComplete={save} isSubmitting={busy} shape="circle" aspectRatio={1} aspectRatioLabel="1:1" outputWidth={512} outputHeight={512} title="Cắt và chỉnh ảnh đại diện" description="Di chuyển, thu phóng, xoay hoặc lật ảnh trước khi lưu." />
    </>
  );
};
