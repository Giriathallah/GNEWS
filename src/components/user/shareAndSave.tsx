"use client";
import React from "react";
import { BookmarkPlus, Facebook, Twitter, Instagram, Copy } from "lucide-react";

interface Props {
  isSaved: boolean;
  onToggleSave: () => void;
  onShare: (platform: string) => void;
}

export default function ShareSaveActions({
  isSaved,
  onToggleSave,
  onShare,
}: Props) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h4 className="font-semibold text-gray-900 mb-4">Bagikan & Simpan</h4>

      <button
        onClick={onToggleSave}
        className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-colors mb-4 ${
          isSaved
            ? "bg-blue-100 text-blue-700 border-2 border-blue-200"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        <BookmarkPlus className="w-5 h-5" />
        <span>{isSaved ? "Tersimpan" : "Simpan Artikel"}</span>
      </button>

      <div className="flex flex-wrap gap-3 justify-center">
        <button
          onClick={() => onShare("facebook")}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full"
        >
          <Facebook className="w-4 h-4" />
        </button>
        <button
          onClick={() => onShare("twitter")}
          className="bg-sky-500 hover:bg-sky-600 text-white p-2 rounded-full"
        >
          <Twitter className="w-4 h-4" />
        </button>
        <button
          onClick={() => onShare("instagram")}
          className="bg-pink-500 hover:bg-pink-600 text-white p-2 rounded-full"
        >
          <Instagram className="w-4 h-4" />
        </button>
        <button
          onClick={() => onShare("copy")}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded-full"
        >
          <Copy className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
