import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Trash2, Zap, AlertCircle, X, Sparkles } from 'lucide-react';

export default function CameraScanner({ onScan, isScanning, isMockMode }) {
  const [image, setImage] = useState(null);
  const [useCamera, setUseCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError('');
    setUseCamera(true);
    setImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // Default to back camera if available
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setCameraError('Unable to access camera. Please upload an image or check permissions.');
      setUseCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setUseCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      
      const base64 = canvas.toDataURL('image/jpeg');
      setImage(base64);
      stopCamera();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const clearImage = () => {
    setImage(null);
  };

  const handleScan = () => {
    if (image) {
      onScan(image);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '16px' }}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {/* Screen Title */}
      <h3 style={{
        fontFamily: 'var(--font-title)',
        fontSize: '18px',
        fontWeight: 700,
        marginBottom: '6px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <Camera size={20} style={{ color: 'hsl(var(--primary))' }} />
        Ingredient Scanner
      </h3>
      <p style={{ fontSize: '13px', color: 'hsl(var(--text-secondary))', marginBottom: '16px' }}>
        Snap a picture of your fridge or pantry to find ingredients.
      </p>

      {/* Main viewport */}
      <div 
        className={`scanner-area ${image || useCamera ? 'has-image' : ''}`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={!image && !useCamera ? triggerUpload : undefined}
      >
        {/* State 1: Camera stream active */}
        {useCamera && (
          <div style={{ position: 'relative', width: '100%', height: '100%', background: '#000' }}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <button
              onClick={stopCamera}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.6)',
                border: 'none',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '0',
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              zIndex: 5
            }}>
              <button
                onClick={capturePhoto}
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: '#fff',
                  border: '5px solid rgba(255,255,255,0.3)',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'hsl(var(--bg-color))'
                }}
              >
                <Camera size={28} />
              </button>
            </div>
          </div>
        )}

        {/* State 2: Selected/Captured Image Preview */}
        {image && !useCamera && (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <img src={image} alt="Scanned ingredient preview" className="preview-img" />
            
            {/* Scanner Line Overlay during AI parsing */}
            {isScanning && (
              <>
                <div className="laser-line" />
                <div className="scanner-overlay">
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                    color: '#fff',
                    textAlign: 'center',
                    padding: '20px'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      border: '3px solid rgba(255,255,255,0.2)',
                      borderTopColor: isMockMode ? 'hsl(var(--primary))' : 'hsl(var(--accent-purple))',
                      animation: 'rotate 1s linear infinite'
                    }} />
                    <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '15px' }}>
                      {isMockMode ? 'Simulating Scan...' : 'Gemini AI Analyzing...'}
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>
                      Parsing ingredients & confidence scores
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Top right edit/clear buttons */}
            {!isScanning && (
              <button
                onClick={clearImage}
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'rgba(239, 68, 68, 0.9)',
                  border: 'none',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        )}

        {/* State 3: Empty state (drag & drop instruction) */}
        {!image && !useCamera && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            color: 'hsl(var(--text-secondary))',
            textAlign: 'center',
            padding: '24px'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'hsl(var(--surface-el))',
              border: '1px solid hsl(var(--surface-border))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'hsl(var(--primary))'
            }}>
              <Upload size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'hsl(var(--text-primary))', fontSize: '14px', marginBottom: '4px' }}>
                Upload or Drop Image
              </div>
              <div style={{ fontSize: '12px' }}>
                Tap to browse library
              </div>
            </div>
          </div>
        )}
      </div>

      {cameraError && (
        <div style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
          color: 'hsl(var(--danger))',
          fontSize: '12px',
          marginTop: '10px',
          background: 'rgba(239, 68, 68, 0.05)',
          padding: '8px 12px',
          borderRadius: '8px'
        }}>
          <AlertCircle size={14} />
          {cameraError}
        </div>
      )}

      {/* Primary controls */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginTop: '16px'
      }}>
        {!image && !useCamera ? (
          <>
            <button
              onClick={startCamera}
              className="btn-secondary"
              style={{ flex: 1 }}
            >
              <Camera size={18} /> Take Photo
            </button>
            <button
              onClick={triggerUpload}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              <Upload size={18} /> Gallery
            </button>
          </>
        ) : (
          image && !isScanning && (
            <button
              onClick={handleScan}
              className={isMockMode ? 'btn-primary' : 'btn-ai'}
              style={{ width: '100%' }}
            >
              {isMockMode ? (
                <>
                  <Zap size={18} /> Run Demo Analysis
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Analyze with Gemini AI
                </>
              )}
            </button>
          )
        )}
      </div>
    </div>
  );
}
