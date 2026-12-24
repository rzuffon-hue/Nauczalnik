import React from 'react';
import { CourseLanguageId } from '../types/course';

export const CourseFlagBadge: React.FC<{
  courseId: CourseLanguageId;
  className?: string;
}> = ({ courseId, className = 'w-7 h-5' }) => {
  if (courseId === 'it') {
    return (
      <svg viewBox="0 0 24 16" className={`rounded-sm shrink-0 shadow-xs ${className}`} aria-hidden="true">
        <rect x="0" y="0" width="8" height="16" fill="#16A34A" />
        <rect x="8" y="0" width="8" height="16" fill="#FFFFFF" />
        <rect x="16" y="0" width="8" height="16" fill="#EF4444" />
        <rect x="0.5" y="0.5" width="23" height="15" rx="1.5" stroke="rgba(15,23,42,0.14)" fill="none" />
      </svg>
    );
  }
  if (courseId === 'es') {
    return (
      <svg viewBox="0 0 24 16" className={`rounded-sm shrink-0 shadow-xs ${className}`} aria-hidden="true">
        <rect x="0" y="0" width="24" height="4" fill="#DC2626" />
        <rect x="0" y="4" width="24" height="8" fill="#FACC15" />
        <rect x="0" y="12" width="24" height="4" fill="#DC2626" />
        <rect x="0.5" y="0.5" width="23" height="15" rx="1.5" stroke="rgba(15,23,42,0.14)" fill="none" />
      </svg>
    );
  }
  if (courseId === 'de') {
    return (
      <svg viewBox="0 0 24 16" className={`rounded-sm shrink-0 shadow-xs ${className}`} aria-hidden="true">
        <rect x="0" y="0" width="24" height="5.33" fill="#0F172A" />
        <rect x="0" y="5.33" width="24" height="5.34" fill="#DC2626" />
        <rect x="0" y="10.67" width="24" height="5.33" fill="#FACC15" />
        <rect x="0.5" y="0.5" width="23" height="15" rx="1.5" stroke="rgba(15,23,42,0.14)" fill="none" />
      </svg>
    );
  }
  if (courseId === 'fr') {
    return (
      <svg viewBox="0 0 24 16" className={`rounded-sm shrink-0 shadow-xs ${className}`} aria-hidden="true">
        <rect x="0" y="0" width="8" height="16" fill="#2563EB" />
        <rect x="8" y="0" width="8" height="16" fill="#FFFFFF" />
        <rect x="16" y="0" width="8" height="16" fill="#DC2626" />
        <rect x="0.5" y="0.5" width="23" height="15" rx="1.5" stroke="rgba(15,23,42,0.14)" fill="none" />
      </svg>
    );
  }
  if (courseId === 'ja') {
    return (
      <svg viewBox="0 0 24 16" className={`rounded-sm shrink-0 shadow-xs ${className}`} aria-hidden="true">
        <rect x="0" y="0" width="24" height="16" fill="#FFFFFF" />
        <circle cx="12" cy="8" r="4.5" fill="#DC2626" />
        <rect x="0.5" y="0.5" width="23" height="15" rx="1.5" stroke="rgba(15,23,42,0.14)" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 16" className={`rounded-sm shrink-0 shadow-xs ${className}`} aria-hidden="true">
      <rect x="0" y="0" width="24" height="16" fill="#1D4ED8" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#DC2626" strokeWidth="1.2" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.5" />
      <path d="M12 0V16M0 8H24" stroke="#DC2626" strokeWidth="2.5" />
      <rect x="0.5" y="0.5" width="23" height="15" rx="1.5" stroke="rgba(15,23,42,0.14)" fill="none" />
    </svg>
  );
};
