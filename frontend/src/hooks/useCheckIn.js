import { useState, useCallback } from 'react';
import { SURVEY_SECTIONS, INITIAL_FORM_STATE } from '../config/survey';

/**
 * useCheckIn
 * --------------
 * Central state + validation for the multi-step check-in form.
 *
 * - Tracks the current section, all answers, and per-field errors.
 * - `goNext`/`goPrev` move between steps, validating before advancing.
 * - `validateAllSections` is used right before submit and jumps back to the
 *   first incomplete section so the user can fix it.
 */
export default function useCheckIn() {
  const [currentSection, setCurrentSection] = useState(0);
  const [formData, setFormData] = useState({ ...INITIAL_FORM_STATE });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const totalSections = SURVEY_SECTIONS.length;
  const section = SURVEY_SECTIONS[currentSection];
  const isFirst = currentSection === 0;
  const isLast = currentSection === totalSections - 1;
  const progress = ((currentSection + 1) / totalSections) * 100;

  const updateField = useCallback((name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clearing the error for this field as soon as it changes feels snappier.
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const validateSection = useCallback(() => {
    // Confirm the current section is complete before moving on.
    const newErrors = {};
    section.fields.forEach((field) => {
      if (field.required) {
        const val = formData[field.name];
        if (field.type === 'multiselect') {
          if (!val || val.length === 0) newErrors[field.name] = 'Please select at least one option';
        } else if (val === '' || val === null || val === undefined) {
          newErrors[field.name] = 'This field is required';
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [section, formData]);

  const validateAllSections = useCallback(() => {
    // Used at submit time: marks every missing answer and jumps back to the
    // first incomplete step.
    const allErrors = {};
    let firstIncompleteSection = null;
    SURVEY_SECTIONS.forEach((sec, secIdx) => {
      sec.fields.forEach((field) => {
        if (field.required) {
          const val = formData[field.name];
          if (field.type === 'multiselect') {
            if (!val || val.length === 0) {
              allErrors[field.name] = 'Please select at least one option';
              if (firstIncompleteSection === null) firstIncompleteSection = secIdx;
            }
          } else if (val === '' || val === null || val === undefined) {
            allErrors[field.name] = 'This field is required';
            if (firstIncompleteSection === null) firstIncompleteSection = secIdx;
          }
        }
      });
    });
    setErrors(allErrors);
    if (firstIncompleteSection !== null) {
      setCurrentSection(firstIncompleteSection);
    }
    return Object.keys(allErrors).length === 0;
  }, [formData]);

  const goNext = useCallback(() => {
    if (!validateSection()) return false;
    if (!isLast) {
      setCurrentSection((prev) => prev + 1);
      return true;
    }
    return false;
  }, [validateSection, isLast]);

  const goPrev = useCallback(() => {
    if (!isFirst) setCurrentSection((prev) => prev - 1);
  }, [isFirst]);

  const goToSection = useCallback(
    (idx) => {
      if (idx >= 0 && idx < totalSections) setCurrentSection(idx);
    },
    [totalSections]
  );

  return {
    currentSection,
    section,
    formData,
    errors,
    isFirst,
    isLast,
    totalSections,
    progress,
    isSubmitting,
    result,
    updateField,
    goNext,
    goPrev,
    goToSection,
    validateAllSections,
    setIsSubmitting,
    setResult,
  };
}
