// src/components/video/VideoRound.jsx
import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function VideoRound() {
  const [question, setQuestion] = useState('');
  const [attemptId, setAttemptId] = useState('');
  const [loading, setLoading] = useState(true);
  const [recording, setRecording] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [videoBlob, setVideoBlob] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null); // Use ref for stream (better cleanup)

  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [formData2, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    resumeUrl: '',
    currentStep: 'info',
    skills: [],
    designation: '',
    experience: '',
    experienceTimeline: [{ title: '', company: '', duration: '' }],
    degree: [{ college: '', degree_name: '', from_to: '' }],
  });

  // Fetch question
  useEffect(() => {
    axios.get('/video/start')
      .then(res => {
        setQuestion(res.data.question);
        setAttemptId(res.data.attemptId);
        setLoading(false);
      })
      .catch(() => setError('Failed to load question'));
  }, []);

  // Start camera & microphone automatically
  useEffect(() => {
    const startMedia = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: true
        });

        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        console.log('Camera + microphone access granted');
      } catch (err) {
        console.error('Media error:', err.name, err.message);
        let msg = 'Failed to access camera/microphone';
        if (err.name === 'NotAllowedError') msg = 'Permission denied. Please allow camera and microphone.';
        if (err.name === 'NotFoundError') msg = 'No camera or microphone detected.';
        if (err.name === 'SecurityError') msg = 'Camera only works on HTTPS (or localhost).';
        setError(msg);
      }
    };

    startMedia();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        console.log('Camera stream stopped');
      }
    };
  }, []);

  // Timer countdown - only one interval
  useEffect(() => {
    let timerId;
    if (recording && timeLeft > 0) {
      timerId = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [recording]);

  // Auto-stop when timer reaches 0
  useEffect(() => {
    if (timeLeft === 0 && recording) {
      handleStop();
    }
  }, [timeLeft, recording]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!streamRef.current) {
      setError("Camera/microphone not ready. Please allow access and refresh.");
      return;
    }

    if (recording) return;

    chunksRef.current = [];
    const recorder = new MediaRecorder(streamRef.current, { mimeType: 'video/webm' });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setVideoBlob(blob);
      handleUpload(blob);
    };

    recorder.onerror = (e) => {
      console.error('Recorder error:', e);
      setError('Recording error. Please try again.');
      setRecording(false);
    };

    recorder.start(1000); // 1-second chunks
    mediaRecorderRef.current = recorder;
    setRecording(true);
    setTimeLeft(120);
  };

  const handleStop = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleUpload = async (blob) => {
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('video', blob, 'interview.webm');
    formData.append('attemptId', attemptId);

    setFormData({
        
      });

    try {
      const uploadRes = await axios.post('/video/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await axios.post('/video/submit', {
        attemptId,
        videoUrl: uploadRes.data.videoUrl,
        audioUrl: uploadRes.data.audioUrl || ''
      });

      setSubmitted(true);
      alert('Video uploaded successfully!');
      console.log('Calling refreshUser now...');
      await refreshUser();   // ← watch what happens here

      navigate('/profile', { replace: true });
      // Optional: save profile
      } catch (err) {
      console.error('Upload error:', err);
      setError('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-2xl">Loading question...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-4xl font-bold text-center mb-10">Video Interview</h2>

      {error && <p className="text-red-600 text-xl text-center mb-6">{error}</p>}

      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-3xl p-8 mb-10 shadow-xl">
        <h3 className="text-2xl font-bold mb-4">Question:</h3>
        <p className="text-xl leading-relaxed">{question}</p>
      </div>

      <div className="text-center mb-8">
        <p className="text-5xl font-bold text-red-600">
          {formatTime(timeLeft)}
        </p>
      </div>

      <div className="relative bg-black rounded-3xl overflow-hidden aspect-video mb-12 shadow-2xl border-4 border-indigo-600">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover scale-x-[-1]" // mirror view
        />
        {recording && (
          <div className="absolute top-6 left-6 bg-red-600 text-white px-6 py-3 rounded-full animate-pulse flex items-center gap-3 text-lg font-bold shadow-lg">
            <div className="w-4 h-4 bg-white rounded-full"></div>
            RECORDING
          </div>
        )}
      </div>

      <div className="text-center">
        {!recording && !videoBlob && !submitted && (
          <Button size="lg" onClick={handleStart} disabled={!streamRef.current}>
            Start Recording
          </Button>
        )}

        {recording && (
          <Button size="lg" variant="danger" onClick={handleStop}>
            Stop Recording
          </Button>
        )}

        {uploading && <p className="text-xl mt-6 text-indigo-600">Uploading video... Please wait.</p>}

        {submitted && (
          <div className="text-center py-20">
            <div className="text-8xl mb-8">✅</div>
            <h2 className="text-4xl font-bold text-green-700 mb-4">Video Submitted!</h2>
            <p className="text-2xl">Moving to next step...</p>
          </div>
        )}
      </div>
    </div>
  );
}