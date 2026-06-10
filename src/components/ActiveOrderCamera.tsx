import React, { useEffect, useRef, useState } from 'react';
import { Camera, AlertCircle, X, Upload, Sparkles, Loader } from 'lucide-react';

interface ActiveOrderCameraProps {
  orderId: string;
  onPhotoCaptured: (photoUrl: string) => void;
  onClose: () => void;
}

export default function ActiveOrderCamera({ orderId, onPhotoCaptured, onClose }: ActiveOrderCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  // Warm theme simulated kitchens food images for perfect simulation
  const simulationOptions = [
    {
      name: 'Paneer Masala Pot',
      url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80'
    },
    {
      name: 'Soft Roti Plate',
      url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80'
    },
    {
      name: 'Aromatic Basmati Biryani',
      url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80'
    },
    {
      name: 'Heritage Herbs Salad',
      url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'
    }
  ];

  useEffect(() => {
    let activeStream: MediaStream | null = null;

    async function startCamera() {
      setIsInitializing(true);
      setError(null);
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false
        });
        activeStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err: any) {
        console.warn("Camera hardware access denied/unavailable:", err);
        setError(
          "Iframe sandbox or missing device permission blocked camera hardware. Please select an option below!"
        );
      } finally {
        setIsInitializing(false);
      }
    }

    startCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => {
          track.stop();
        });
      }
    };
  }, []);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    // Play flash effect
    setFlash(true);
    setTimeout(() => setFlash(false), 200);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      // Draw the video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      try {
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onPhotoCaptured(dataUrl);
      } catch (err) {
        console.error("Failed to extract canvas context URL:", err);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onPhotoCaptured(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-brand-sand/15 border border-brand-sand/70 rounded-2xl p-4 md:p-5 space-y-4 animate-in fade-in duration-300 text-left" id={`camera-portal-${orderId}`}>
      {/* Header section with closing control */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h4 className="text-xs font-black uppercase tracking-widest text-brand-green font-sans flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-brand-green" /> 
            <span>Capture Dish Presentation</span>
          </h4>
          <p className="text-[10px] text-brand-charcoal/50 leading-relaxed font-sans">
            Verify weight, temperature proof, and clean bio-packaging.
          </p>
        </div>
        <button 
          onClick={onClose}
          type="button"
          className="p-1 rounded-full hover:bg-brand-sand/30 text-brand-charcoal/50 hover:text-brand-charcoal transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Video Viewport / Capture State container */}
      <div className="relative rounded-xl overflow-hidden border border-brand-sand bg-brand-charcoal min-h-[220px] flex items-center justify-center">
        {/* Flash effect overlay */}
        {flash && (
          <div className="absolute inset-0 bg-white z-20 animate-out fade-out duration-200" />
        )}

        {isInitializing && !error && (
          <div className="flex flex-col items-center gap-2 text-brand-cream/60">
            <Loader className="w-6 h-6 animate-spin text-brand-green" />
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Initializing Camera...</span>
          </div>
        )}

        {!isInitializing && !error && (
          <div className="w-full h-full flex flex-col">
            <video 
              ref={videoRef}
              autoPlay 
              playsInline 
              muted 
              className="w-full h-48 md:h-56 object-cover bg-black"
            />
            
            {/* Direct Capture Controller buttons */}
            <div className="bg-brand-charcoal/90 p-2.5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCapture}
                className="px-4 py-2 bg-brand-green hover:bg-brand-green-hover text-brand-cream rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                id={`btn-snap-photo-${orderId}`}
              >
                <Camera className="w-3.5 h-3.5" /> Snap Raw Photo
              </button>
            </div>
          </div>
        )}

        {/* Hidden Canvas used back-office for freezing pixels */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Error / Sandbox fallback view */}
        {error && (
          <div className="p-4 text-center space-y-3 max-w-sm">
            <div className="flex justify-center">
              <AlertCircle className="w-7 h-7 text-brand-ochre" />
            </div>
            <p className="text-[10.5px] text-brand-cream/80 leading-relaxed font-sans">
              Camera access is guarded or limited inside the development iframe browser container.
            </p>
          </div>
        )}
      </div>

      {/* Backup Upload Options & High-Polish Simulation Snaps */}
      <div className="space-y-3 bg-brand-cream/35 p-3 rounded-2xl border border-brand-sand/50">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-brand-charcoal/50">
            Alternate Snap Options:
          </span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer bg-brand-sand hover:bg-brand-sand-hover border border-brand-sand px-2 py-1 rounded-lg text-[9.5px] font-black text-brand-charcoal transition">
            <Upload className="w-3 h-3" />
            <span>Upload Photo</span>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileUpload} 
              className="hidden" 
            />
          </label>
        </div>

        {/* Simulated Plate presets */}
        <div className="space-y-1.5">
          <span className="block text-[8.5px] font-bold text-brand-charcoal/45 uppercase flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-brand-ochre" /> Mock Prepared Kitchen Snatter (Developer Kit):
          </span>
          <div className="grid grid-cols-4 gap-2">
            {simulationOptions.map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onPhotoCaptured(opt.url)}
                className="group relative h-12 rounded-lg overflow-hidden border border-brand-sand hover:border-brand-green transition text-left cursor-pointer"
                title={opt.name}
              >
                <img 
                  src={opt.url} 
                  alt={opt.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-150"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition flex items-end justify-center pb-0.5">
                  <span className="text-[7.5px] font-sans font-bold text-white truncate px-1 max-w-full">
                    {opt.name.split(' ')[0]}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
