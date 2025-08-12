"use client";
import React from "react";
import {
  BookmarkPlus,
  Bookmark,
  Facebook,
  Twitter,
  Instagram,
  MessageSquare,
  Link,
  Loader2,
} from "lucide-react";

interface Props {
  isSaved: boolean;
  savesCount: number;
  saveLoading: boolean;
  onToggleSave: () => void;
  onShare: (platform: string) => void;
}

export default function ShareSaveActions({
  isSaved,
  savesCount,
  saveLoading,
  onToggleSave,
  onShare,
}: Props) {
  return (
    <div className="bg-card rounded-xl shadow-lg p-6">
      <h4 className="font-semibold text-foreground mb-4">Bagikan & Simpan</h4>

      <button
        onClick={onToggleSave}
        disabled={saveLoading}
        className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-colors mb-4 disabled:opacity-50 disabled:cursor-not-allowed ${
          isSaved
            ? "bg-blue-100 text-blue-700 border-2 border-blue-200 hover:bg-blue-200"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        }`}
      >
        {saveLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : isSaved ? (
          <Bookmark className="w-5 h-5 fill-current" />
        ) : (
          <BookmarkPlus className="w-5 h-5" />
        )}
        <span>
          {saveLoading
            ? isSaved
              ? "Menghapus..."
              : "Menyimpan..."
            : isSaved
            ? "Tersimpan"
            : "Simpan"}
        </span>
      </button>

      {/* Show saves count */}
      {savesCount > 0 && (
        <div className="text-center mb-4 text-sm text-muted-foreground">
          {savesCount} orang menyimpan artikel ini
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onShare("whatsapp")}
          className="flex flex-col items-center space-y-2 p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors group"
        >
          <MessageSquare className="w-6 h-6 text-green-600" />
          <span className="text-xs text-green-700 font-medium">WhatsApp</span>
        </button>

        <button
          onClick={() => onShare("twitter")}
          className="flex flex-col items-center space-y-2 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group"
        >
          <Twitter className="w-6 h-6 text-blue-600" />
          <span className="text-xs text-blue-700 font-medium">Twitter</span>
        </button>

        <button
          onClick={() => onShare("facebook")}
          className="flex flex-col items-center space-y-2 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group"
        >
          <Facebook className="w-6 h-6 text-blue-800" />
          <span className="text-xs text-blue-800 font-medium">Facebook</span>
        </button>

        <button
          onClick={() => onShare("instagram")}
          className="flex flex-col items-center space-y-2 p-3 bg-pink-50 hover:bg-pink-100 rounded-lg transition-colors group"
        >
          <Instagram className="w-6 h-6 text-pink-600" />
          <span className="text-xs text-pink-700 font-medium">Instagram</span>
        </button>

        <button
          onClick={() => onShare("threads")}
          className="flex flex-col items-center space-y-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
        >
          <MessageSquare className="w-6 h-6 text-gray-600" />
          <span className="text-xs text-gray-700 font-medium">Threads</span>
        </button>

        <button
          onClick={() => onShare("copy")}
          className="flex flex-col items-center space-y-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group col-span-2"
        >
          <Link className="w-6 h-6 text-gray-600" />
          <span className="text-xs text-gray-700 font-medium">Salin Link</span>
        </button>
      </div>
    </div>
  );
}
