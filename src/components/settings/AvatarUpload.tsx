import { useState, useRef } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface AvatarUploadProps {
  currentAvatarUrl: string | null;
  onUploadComplete: (url: string) => void;
}

export function AvatarUpload({ currentAvatarUrl, onUploadComplete }: AvatarUploadProps) {
  const { user } = useAuth();

  // Use Google avatar as fallback if no custom avatar is set
  const googleAvatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const displayAvatarUrl = currentAvatarUrl || googleAvatarUrl;
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor seleciona uma imagem');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('A imagem deve ter menos de 2MB');
      return;
    }

    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;

      // Upload the file
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Add cache buster to URL
      const urlWithCacheBuster = `${publicUrl}?t=${Date.now()}`;
      
      onUploadComplete(urlWithCacheBuster);
      toast.success('Foto atualizada com sucesso');
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Upload error:', error);
      }
      toast.error('Erro ao fazer upload da foto');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        className="relative group"
      >
        <div className="w-20 h-20 rounded-full overflow-hidden bg-secondary flex items-center justify-center">
          {displayAvatarUrl ? (
            <img
              src={displayAvatarUrl}
              alt="Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-2xl font-semibold text-muted-foreground">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </span>
          )}
        </div>
        
        {/* Overlay */}
        <div className="absolute inset-0 rounded-full bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          {uploading ? (
            <Loader2 className="h-6 w-6 text-background animate-spin" />
          ) : (
            <Camera className="h-6 w-6 text-background" />
          )}
        </div>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div>
        <p className="text-sm font-medium text-foreground">Foto de perfil</p>
        <p className="text-xs text-muted-foreground">JPG, PNG. Máx 2MB</p>
      </div>
    </div>
  );
}
