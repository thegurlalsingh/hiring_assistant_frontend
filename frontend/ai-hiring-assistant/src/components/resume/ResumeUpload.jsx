// src/components/resume/ResumeUpload.jsx
import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
// import refreshUser from '../../context/AuthContext.jsx'
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { Trash2, Plus } from 'lucide-react'; // assuming you have lucide-react installed

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const { refreshUser } = useAuth();
  const navigate = useNavigate();   // ← ADD THIS LINE

  const [formData, setFormData] = useState({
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

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'application/pdf') {
      setFile(selected);
      setError('');
    } else {
      setError('Please upload a PDF file only');
      setFile(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type === 'application/pdf') {
      setFile(dropped);
      setError('');
    } else {
      setError('Please drop a PDF file');
      setFile(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;

    setUploading(true);
    setError('');

    const formDataUpload = new FormData();
    formDataUpload.append('resume', file);

    try {
      const res = await axios.post('/user/info_resume', formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const parsed = res.data.parsedData || {};

      setParsedData(parsed);

      // Map parsed data to form state
      setFormData({
        name: parsed.name || '',
        phone: parsed.phone || '',
        location: parsed.location || '',
        resumeUrl: parsed.resumeUrl || '',
        currentStep: parsed.currentStep || 'info',
        skills: Array.isArray(parsed.skills) ? parsed.skills : [],
        designation: parsed.designation || '',
        experience: parsed.experience || '',
        experienceTimeline:
          Array.isArray(parsed.experienceTimeline) && parsed.experienceTimeline.length > 0
            ? parsed.experienceTimeline
            : [{ title: '', company: '', duration: '' }],
        degree:
          Array.isArray(parsed.degree) && parsed.degree.length > 0
            ? parsed.degree
            : [{ college: '', degree_name: '', from_to: '' }],
      });

      setIsEditing(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload & parsing failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
  try {
    console.log('Sending profile data:', formData);
    const response = await axios.post('/user/save-profile', formData);
    console.log('Save response:', response.data);
    // ← Explicitly check success (good practice)
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Server responded with failure');
    }

    console.log('Profile saved successfully:', response.data);

    // Update user context with fresh data from server
    refreshUser(response.data.user);

    alert('Profile saved successfully! Moving to next step...');

    // Navigate — replace history so user can't go back to edit form
    navigate('/profile', { replace: true });

    // Optional: small delay then reload if you really need it (usually not needed)
    // setTimeout(() => window.location.reload(), 300);

  } catch (err) {
    // Improved error logging
    console.error('Save profile failed:', err);
    if (err.response) {
      console.error('Server response:', err.response.data);
      console.error('Status:', err.response.status);
    }

    // User-friendly message
    const serverMessage = err.response?.data?.message || err.message || 'Failed to save profile';
    setError(serverMessage);
  }
};

  // ────────────────────────────────────────────────
  //   Helpers for dynamic arrays
  // ────────────────────────────────────────────────

  const addExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experienceTimeline: [...prev.experienceTimeline, { title: '', company: '', duration: '' }],
    }));
  };

  const removeExperience = (index) => {
    setFormData((prev) => ({
      ...prev,
      experienceTimeline: prev.experienceTimeline.filter((_, i) => i !== index),
    }));
  };

  const updateExperience = (index, field, value) => {
    setFormData((prev) => {
      const newTimeline = [...prev.experienceTimeline];
      newTimeline[index] = { ...newTimeline[index], [field]: value };
      return { ...prev, experienceTimeline: newTimeline };
    });
  };

  const addDegree = () => {
    setFormData((prev) => ({
      ...prev,
      degree: [...prev.degree, { college: '', degree_name: '', from_to: '' }],
    }));
  };

  const removeDegree = (index) => {
    setFormData((prev) => ({
      ...prev,
      degree: prev.degree.filter((_, i) => i !== index),
    }));
  };

  const updateDegree = (index, field, value) => {
    setFormData((prev) => {
      const newDegree = [...prev.degree];
      newDegree[index] = { ...newDegree[index], [field]: value };
      return { ...prev, degree: newDegree };
    });
  };

  return (
    <div className="min-screen max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-10 text-center">
        Upload & Review Your Profile
      </h2>

      {/* ─── Upload Area ─── */}
      {!isEditing ? (
        <>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={(e) => e.preventDefault()}
            className="border-4 border-dashed border-indigo-300 rounded-2xl p-16 text-center hover:border-indigo-500 transition bg-indigo-50/50 cursor-pointer"
          >
            <svg className="w-24 h-24 mx-auto text-indigo-600 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <p className="text-2xl text-gray-700 mb-3">Drop your resume (PDF) here</p>
            <p className="text-gray-500 mb-8">or</p>

            <label
              htmlFor="resume-upload"
              className="inline-flex items-center gap-3 px-8 py-4 text-lg font-medium rounded-xl bg-indigo-600 text-white cursor-pointer hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-300 transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Choose PDF File
            </label>
            <input id="resume-upload" type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" />
          </div>

          {error && <div className="mt-6 text-red-600 text-center text-lg font-medium">{error}</div>}

          {file && (
            <div className="mt-10 p-8 bg-gray-50 rounded-2xl text-center shadow-sm">
              <p className="text-xl mb-6">
                Selected: <strong className="text-indigo-700">{file.name}</strong>
              </p>
              <Button size="lg" onClick={handleSubmit} loading={uploading} disabled={uploading}>
                {uploading ? 'Parsing Resume...' : 'Upload & Parse'}
              </Button>
            </div>
          )}
        </>
      ) : (
        /* ─── Edit Form ─── */
        <div className="mt-8 space-y-10">
          <h3 className="text-2xl font-bold text-center text-green-700 mb-6">Review & Edit Your Details</h3>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Full Name"
                className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
              />
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Phone number"
                className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="City, State"
                className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Designation</label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                placeholder="Current Role"
                className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Experience</label>
              <input
                type="text"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                placeholder="e.g. 4 years"
                className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Skills (comma separated)</label>
            <input
              type="text"
              value={formData.skills.join(', ')}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              placeholder="React, Node.js, TypeScript, AWS, MongoDB"
              className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
            />
          </div>

          {/* Experience Timeline */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <label className="block text-lg font-semibold text-gray-800">Work Experience</label>
              <button
                type="button"
                onClick={addExperience}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Plus size={18} /> Add Experience
              </button>
            </div>

            {formData.experienceTimeline.map((exp, index) => (
              <div key={index} className="p-5 border border-gray-200 rounded-xl bg-gray-50 relative">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={exp.title}
                    onChange={(e) => updateExperience(index, 'title', e.target.value)}
                    placeholder="Job Title"
                    className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-300"
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => updateExperience(index, 'company', e.target.value)}
                    placeholder="Company"
                    className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-300"
                  />
                  <input
                    type="text"
                    value={exp.duration}
                    onChange={(e) => updateExperience(index, 'duration', e.target.value)}
                    placeholder="Duration (e.g. Jan 2022 - Present)"
                    className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-300"
                  />
                </div>

                {formData.experienceTimeline.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeExperience(index)}
                    className="absolute top-3 right-3 text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Education */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <label className="block text-lg font-semibold text-gray-800">Education</label>
              <button
                type="button"
                onClick={addDegree}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Plus size={18} /> Add Education
              </button>
            </div>

            {formData.degree.map((edu, index) => (
              <div key={index} className="p-5 border border-gray-200 rounded-xl bg-gray-50 relative">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={edu.college}
                    onChange={(e) => updateDegree(index, 'college', e.target.value)}
                    placeholder="College / University"
                    className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-300"
                  />
                  <input
                    type="text"
                    value={edu.degree_name}
                    onChange={(e) => updateDegree(index, 'degree_name', e.target.value)}
                    placeholder="Degree (e.g. B.Tech CSE)"
                    className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-300"
                  />
                  <input
                    type="text"
                    value={edu.from_to}
                    onChange={(e) => updateDegree(index, 'from_to', e.target.value)}
                    placeholder="Duration (e.g. 2019 - 2023)"
                    className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-300"
                  />
                </div>

                {formData.degree.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDegree(index)}
                    className="absolute top-3 right-3 text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Save Button */}
          <div className="text-center mt-12">
            <Button size="xl" onClick={handleSave} className="px-12 py-5 text-xl">
              Save Profile & Proceed
            </Button>
          </div>

          {error && <div className="mt-6 text-red-600 text-center text-lg">{error}</div>}
        </div>
      )}
    </div>
  );
}