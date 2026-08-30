// ---------------------------------------------------------------------------
// Survey definition
// ---------------------------------------------------------------------------
// IMPORTANT: The `options` below are the exact answer strings the ML models
// were trained on (see ..\..\..\neurocare_cleaned_renamed.csv). If you change
// any option label you MUST update the matching maps in
// backend/feature_engineering.py too, or the model will silently mis-handle
// that answer. Keep these values in sync!
// ---------------------------------------------------------------------------

export const SURVEY_SECTIONS = [
  {
    id: 'demographics',
    title: 'Demographics',
    icon: '\uD83D\uDC64',
    description: 'Tell us a bit about yourself',
    motivator: "Great start! Let's get to know you better.",
    fieldMotivators: [
      "Almost there for this section!",
      "Just a couple more to go!",
      "You're doing great, keep going!",
      "Last one here - nice work!",
    ],
    fields: [
      {
        name: 'age_group',
        label: 'What is your age group?',
        type: 'select',
        options: ['Under 18', '18-22', '23-27', '28-35', '35+'],
        required: true,
      },
      {
        name: 'gender',
        label: 'What is your gender?',
        type: 'select',
        options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'],
        required: true,
      },
      {
        name: 'role',
        label: 'What best describes your current role?',
        type: 'select',
        options: [
          'University student',
          'Full-time employee',
          'Student & working',
          'Part-time employee',
          'Other',
        ],
        required: true,
      },
      {
        name: 'shift_type',
        label: 'What is your typical work or study shift type?',
        type: 'select',
        options: [
          'Day shift',
          'Day shift / regular hours',
          'Night shift',
          'Flexible / remote',
          'Rotational / irregular',
        ],
        required: true,
      },
    ],
  },
  {
    id: 'sleep',
    title: 'Sleep',
    icon: '\uD83D\uDCA4',
    description: 'Help us understand your sleep patterns',
    motivator: "Sleep is the foundation of wellness. Let's explore yours!",
    fieldMotivators: [
      "Good questions ahead!",
      "Almost done with sleep insights!",
      "Just one more after this!",
      "Sleep section complete!",
    ],
    fields: [
      {
        name: 'sleep_hours',
        label: 'On average, how many hours of sleep do you get per night?',
        type: 'select',
        options: ['Less than 4 hrs', '4-5 hrs', '6-7 hrs', '7-8 hrs', 'More than 8 hrs'],
        required: true,
      },
      {
        name: 'sleep_schedule_consistency',
        label: 'How consistent is your sleep schedule?',
        type: 'select',
        options: ['Very consistent', 'Mostly consistent', 'Somewhat inconsistent', 'Very inconsistent'],
        required: true,
      },
      {
        name: 'sleep_disturbance_frequency',
        label: 'How often do you experience sleep disturbances?',
        type: 'select',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'],
        required: true,
      },
      {
        name: 'rested_after_waking',
        label: 'How often do you feel rested after waking up?',
        type: 'select',
        options: ['Almost always', 'Often', 'Sometimes', 'Rarely', 'Never'],
        required: true,
      },
    ],
  },
  {
    id: 'workload',
    title: 'Workload',
    icon: '\uD83D\uDCBC',
    description: 'Share about your work or study demands',
    motivator: "You're juggling a lot - let's see how you're managing it all!",
    fieldMotivators: [
      "You're over a third done!",
      "Keep that momentum going!",
      "Almost through this section!",
      "Workload section wrapped up!",
    ],
    fields: [
      {
        name: 'weekly_work_study_hours',
        label: 'How many hours per week do you typically study or work?',
        type: 'select',
        options: ['Less than 20 hrs', '20-35 hrs', '36-45 hrs', '46-55 hrs', '55+ hrs'],
        required: true,
      },
      {
        name: 'deadline_pressure_frequency',
        label: 'How frequently do you face tight deadlines or high-pressure tasks?',
        type: 'select',
        options: ['Rarely', 'Once a month', 'Weekly', 'Several times a week', 'Daily'],
        required: true,
      },
      {
        name: 'workload_manageability',
        label: 'How manageable do you find your current workload?',
        type: 'scale',
        min: 1,
        max: 5,
        labels: { 1: 'Not at all', 5: 'Very manageable' },
        required: true,
      },
      {
        name: 'overtime_frequency',
        label: 'How often do you work overtime or study beyond planned hours?',
        type: 'select',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'],
        required: true,
      },
    ],
  },
  {
    id: 'mood',
    title: 'Mood & Emotions',
    icon: '\uD83D\uDE0A',
    description: 'Reflect on your recent emotional state',
    motivator: "Halfway there! Taking time to check in with yourself is powerful.",
    fieldMotivators: [
      "Great self-reflection!",
      "You're doing amazing!",
      "Almost done with emotions!",
      "Mood check complete!",
    ],
    fields: [
      {
        name: 'overall_mood',
        label: 'How would you rate your overall mood over the past week?',
        type: 'scale',
        min: 1,
        max: 5,
        labels: { 1: 'Very low', 5: 'Very positive' },
        required: true,
      },
      {
        name: 'overwhelmed_frequency',
        label: 'How often do you feel overwhelmed by your responsibilities?',
        type: 'select',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'],
        required: true,
      },
      {
        name: 'relax_ability',
        label: 'How easily can you relax and unwind after work or study?',
        type: 'select',
        options: ['Very easily', 'Easily', 'With some difficulty', 'With much difficulty', 'Unable to relax'],
        required: true,
      },
      {
        name: 'emotional_exhaustion',
        label: 'How would you rate your level of emotional exhaustion lately?',
        type: 'scale',
        min: 1,
        max: 5,
        labels: { 1: 'No exhaustion', 5: 'Completely exhausted' },
        required: true,
      },
    ],
  },
  {
    id: 'lifestyle',
    title: 'Lifestyle',
    icon: '\uD83C\uDFC3',
    description: 'Tell us about your daily habits',
    motivator: "Your daily habits shape your wellbeing. Almost there!",
    fieldMotivators: [
      "Two more to go!",
      "You're on a roll!",
      "Just one left here!",
      "Lifestyle insights captured!",
    ],
    fields: [
      {
        name: 'exercise_days',
        label: 'How many days per week do you engage in physical exercise?',
        type: 'select',
        options: ['Every day', '5-6 days', '3-4 days', '1-2 days', '0 days'],
        required: true,
      },
      {
        name: 'social_interaction',
        label: 'How would you rate your level of meaningful social interaction?',
        type: 'select',
        options: ['Very high', 'High', 'Moderate', 'Low', 'Very low'],
        required: true,
      },
      {
        name: 'screen_time',
        label: 'How many hours per day do you spend on screens outside work/study?',
        type: 'select',
        options: ['Less than 1 hr', '1-2 hrs', '3-4 hrs', '5-6 hrs', 'More than 6 hrs'],
        required: true,
      },
      {
        name: 'social_media_frequency',
        label: 'How frequently do you use social media per day?',
        type: 'select',
        options: ['Rarely / never', 'Once or twice', '3-5 times', 'Frequently throughout day', 'Constantly'],
        required: true,
      },
    ],
  },
  {
    id: 'coping',
    title: 'Stress & Coping',
    icon: '\uD83D\uDCA8',
    description: 'Help us understand how you handle stress',
    motivator: "Final section! You've almost unlocked your wellness report!",
    fieldMotivators: [
      "Almost at the finish line!",
      "Just a couple more!",
      "One more to go!",
      "You did it! Ready for your results!",
    ],
    fields: [
      {
        name: 'stress_level_raw',
        label: 'How would you rate your current stress level?',
        type: 'select',
        options: [
          'Low - feeling calm',
          'Moderate - manageable tension',
          'High - noticeably stressed',
          'Severe - overwhelmed',
        ],
        required: true,
      },
      {
        name: 'coping_ability',
        label: 'How well are you currently able to cope with your daily demands?',
        type: 'scale',
        min: 1,
        max: 5,
        labels: { 1: 'Not at all', 5: 'Very well' },
        required: true,
      },
      {
        name: 'physical_stress_symptoms',
        label: 'How frequently do you experience physical symptoms of stress?',
        type: 'select',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost daily'],
        required: true,
      },
      {
        name: 'stress_relief_practices',
        label: 'Do you regularly use any stress-relief practices?',
        type: 'multiselect',
        options: [
          'Exercise / sport',
          'Meditation / mindfulness',
          'Journaling',
          'Social activities',
          'No practices',
        ],
        required: true,
      },
    ],
  },
];

export const INITIAL_FORM_STATE = SURVEY_SECTIONS.reduce((acc, section) => {
  section.fields.forEach((field) => {
    if (field.type === 'multiselect') {
      acc[field.name] = [];
    } else if (field.type === 'scale') {
      acc[field.name] = null;
    } else {
      acc[field.name] = '';
    }
  });
  return acc;
}, {});
