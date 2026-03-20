import ResumeUpload from '../components/resume/ResumeUpload';

const steps = ['Resume', 'MCQ Test', 'Video Interview', 'Coding Challenge', 'Finished'];

export default function ResumePage() {
  return (
    <div className="min-h-screen items-center">
      <ResumeUpload />
    </div>
  );
}