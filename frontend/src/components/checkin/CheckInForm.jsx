import { useState } from 'react';
import QuestionSection from './QuestionSection';
import SectionDone from './SectionDone';
import StepIndicator from './StepIndicator';
import { SURVEY_SECTIONS } from '../../config/survey';
import { submitSurvey } from '../../api/neurocare';
import { useToast } from '../../context/toast';
import './CheckInForm.css';

export default function CheckInForm({ surveyState, onComplete }) {
  const {
    currentSection,
    section,
    formData,
    errors,
    isFirst,
    isLast,
    totalSections,
    progress,
    isSubmitting,
    updateField,
    goNext,
    goPrev,
    goToSection,
    validateAllSections,
    setIsSubmitting,
  } = surveyState;

  const [showCelebration, setShowCelebration] = useState(false);
  const [completedSection, setCompletedSection] = useState(null);
  const [direction, setDirection] = useState('next');
  const { success, error } = useToast();

  const handleNext = () => {
    const valid = goNext();
    if (valid) {
      setCompletedSection(section);
      setShowCelebration(true);
    }
  };

  const handleContinue = () => {
    setShowCelebration(false);
    setCompletedSection(null);
    setDirection('next');
  };

  const handleSubmit = async () => {
    if (!validateAllSections()) {
      error('Please complete all sections before getting your results.');
      return;
    }
    setIsSubmitting(true);
    try {
      const data = await submitSurvey(formData);
      success('Your wellness report is ready!');
      onComplete(data);
    } catch (err) {
      error('Prediction failed: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="survey-form">
      <StepIndicator
        currentSection={currentSection}
        totalSections={totalSections}
        sections={SURVEY_SECTIONS}
        goToSection={goToSection}
      />

      <div className="survey-card">
        {showCelebration && completedSection ? (
          <SectionDone section={completedSection} onContinue={handleContinue} />
        ) : (
          <>
            <div className="section-animate" key={currentSection}>
              <QuestionSection
                section={section}
                formData={formData}
                errors={errors}
                updateField={updateField}
              />
            </div>

            <div className="survey-nav">
              {!isFirst && (
                <button
                  className="btn btn-secondary"
                  onClick={() => { setDirection('prev'); goPrev(); }}
                >
                  &larr; Previous
                </button>
              )}
              <div className="survey-nav-spacer" />
              {isLast ? (
                <button
                  className="btn btn-primary btn-submit"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="btn-loading">
                      <span className="spinner" />
                      Analysing...
                    </span>
                  ) : (
                    'Get My Results'
                  )}
                </button>
              ) : (
                <button className="btn btn-primary" onClick={handleNext}>
                  Next &rarr;
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {!showCelebration && (
        <p className="survey-timer">
          This check-in takes approximately 2-3 minutes to complete.
        </p>
      )}
    </div>
  );
}
