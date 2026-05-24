import { X } from "lucide-react";

export default function VideoPlayer({ videoUrl, onClose }) {
  if (!videoUrl) return null;
  return (
    <div className="mt-2 rounded-xl overflow-hidden border border-emerald-200 relative">
      <button
        onClick={onClose}
        className="absolute top-2 right-2 z-10 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
      >
        <X size={12} />
      </button>
      <video
        src={videoUrl}
        controls
        autoPlay
        className="w-full rounded-xl max-h-48 object-cover"
      />
    </div>
  );
}