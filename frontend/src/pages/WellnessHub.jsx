import { useState } from 'react';
import BreathingExercise from '../components/games/BreathingExercise';
import MemoryMatch from '../components/games/MemoryMatch';
import './WellnessHub.css';

const STRESS_RELIEF_CARDS = [
  {
    id: 'journal',
    icon: '\uD83D\uDCD4',
    tag: 'Mindfulness',
    title: 'The 5-Minute Journal Method',
    subtitle: 'Write your way to calm',
    content:
      'Grab a notebook and spend 5 minutes writing whatever comes to mind. Do not worry about grammar or structure -- just let your thoughts flow onto the page. Research shows expressive writing reduces anxiety, improves mood, and helps process difficult emotions. Try it first thing in the morning or right before bed.',
    tips: [
      'Write 3 things you are grateful for today',
      'Describe one worry and one action you can take',
      'End with a positive affirmation about yourself',
    ],
    color: 'sage',
  },
  {
    id: 'overthinking',
    icon: '\uD83E\uDDCD',
    tag: 'Mental Clarity',
    title: 'How to Stop Overthinking',
    subtitle: 'Practical techniques that actually work',
    content:
      'Overthinking traps us in a cycle of worry and analysis paralysis. The key is to interrupt the pattern with structured techniques rather than trying to "just stop thinking about it." These methods are backed by cognitive behavioural therapy research.',
    tips: [
      'The 2-minute rule: if a decision takes under 2 minutes, make it now',
      'Schedule a 15-minute "worry window" so thoughts do not spill all day',
      'Ask yourself: "Will this matter in 5 years?" If not, let it go',
      'Write the thought down, then close the notebook -- externalise it',
      'Do a body scan: physical tension often fuels mental spirals',
    ],
    color: 'plum',
  },
  {
    id: 'nature',
    icon: '\uD83C\uDF33',
    tag: 'Environment',
    title: 'Nature Resets Your Brain',
    subtitle: 'Why a walk outside is powerful medicine',
    content:
      'Spending just 20 minutes in a green space lowers cortisol levels significantly. This is sometimes called "forest bathing" (shinrin-yoku). Even a short walk around your neighbourhood or sitting in a park can shift your mental state. Nature engages your attention softly, giving your overworked prefrontal cortex a chance to rest.',
    tips: [
      'Take a 10-minute walk without your phone',
      'Eat lunch outside, even if it is just 15 minutes of fresh air',
      'Add a small plant to your workspace for a visual nature break',
    ],
    color: 'sky',
  },
  {
    id: 'social',
    icon: '\uD83E\uDD1D',
    tag: 'Connection',
    title: 'The Power of Small Talk',
    subtitle: 'Why casual conversations boost wellbeing',
    content:
      'You do not need deep heart-to-heart conversations to feel the benefits of social connection. Even brief, pleasant exchanges -- with a barista, colleague, or neighbour -- increase feelings of belonging and reduce loneliness. Social interaction triggers oxytocin release and reminds us we are part of a community.',
    tips: [
      'Greet one person warmly each day with eye contact and a smile',
      'Send a short message to someone you have not spoken to recently',
      'Join a group activity: gym class, study group, or club',
    ],
    color: 'rose',
  },
  {
    id: 'movement',
    icon: '\uD83E\uDDD8',
    tag: 'Body',
    title: 'Micro-Workouts for Stress',
    subtitle: 'Move your body in 5 minutes or less',
    content:
      'You do not need an hour at the gym. Short bursts of movement -- stretching, jumping jacks, a brisk walk up stairs -- release endorphins and break the physical tension that builds up from sitting and worrying. Even 5 minutes of movement can lower your heart rate and improve focus.',
    tips: [
      'Do 10 jumping jacks between study sessions',
      'Stretch your neck, shoulders, and hips every hour',
      'Try a 5-minute yoga flow on YouTube during a break',
    ],
    color: 'coral',
  },
  {
    id: 'digital',
    icon: '\uD83D\uDCF1',
    tag: 'Digital Wellness',
    title: 'Digital Detox Strategies',
    subtitle: 'Reclaim your attention from screens',
    content:
      'Constant notifications and social media scrolling fragment your attention and elevate stress hormones. You do not need to go fully offline -- just creating intentional boundaries with technology gives your brain space to recover and focus.',
    tips: [
      'Turn off non-essential notifications for one week',
      'Set phone-free zones: bedroom, dining table, study desk',
      'Replace the first and last 30 minutes of screen time with a book or journal',
      'Use grayscale mode on your phone to reduce the pull of apps',
    ],
    color: 'sky',
  },
];

const QUICK_TIPS = [
  { emoji: '\uD83C\uDF1F', text: 'Take 3 slow, deep breaths right now' },
  { emoji: '\uD83D\uDCA4', text: 'Close your eyes for 30 seconds and relax your jaw' },
  { emoji: '\uD83D\uDD7A', text: 'Drink a glass of water -- dehydration increases anxiety' },
  { emoji: '\uD83D\uDECC', text: 'Stand up and stretch for 1 minute' },
  { emoji: '\u2728', text: 'Name 3 things you can see, 2 you can hear, 1 you can feel' },
  { emoji: '\uD83C\uDFB5', text: 'Put on a calming song and just listen' },
  { emoji: '\u2615', text: 'Make a warm drink and savour it without distractions' },
  { emoji: '\uD83D\uDCDD', text: 'Write down one thing worrying you and fold the paper away' },
];

export default function WellnessHub() {
  const [activeGame, setActiveGame] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);

  return (
    <div className="wellness-page">
      <section className="wellness-hero anim-fade-up">
        <span className="wellness-badge">Wellness Toolkit</span>
        <h1 className="wellness-title">Stress-Free Living</h1>
        <p className="wellness-desc">
          Explore evidence-based techniques, practical tips, and interactive exercises
          designed to help you manage stress and quiet overthinking.
        </p>
      </section>

      <section className="quick-tips anim-fade-up anim-delay-1">
        <h2 className="section-title">Quick Calm Down Tips</h2>
        <div className="tips-scroll">
          {QUICK_TIPS.map((tip, i) => (
            <div key={i} className="tip-pill anim-fade-up" style={{ animationDelay: `${0.05 * i}s` }}>
              <span className="tip-emoji">{tip.emoji}</span>
              <span className="tip-text">{tip.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="magazine-section anim-fade-up anim-delay-2">
        <h2 className="section-title">Stress-Free Solutions</h2>
        <p className="section-subtitle">Magazine-style guides to help you relax, refocus, and recharge</p>
        <div className="magazine-grid">
          {STRESS_RELIEF_CARDS.map((card, i) => (
            <article
              key={card.id}
              className={`magazine-card ${card.color} ${expandedCard === card.id ? 'expanded' : ''}`}
              style={{ animationDelay: `${0.1 * i}s` }}
            >
              <div className="card-top">
                <span className={`card-tag ${card.color}`}>{card.tag}</span>
                <span className="card-icon">{card.icon}</span>
              </div>
              <h3 className="card-title">{card.title}</h3>
              <p className="card-subtitle">{card.subtitle}</p>
              <p className="card-body">{card.content}</p>

              <button
                className="card-expand-btn"
                onClick={() => setExpandedCard(expandedCard === card.id ? null : card.id)}
              >
                {expandedCard === card.id ? 'Show Less' : 'Read More & Tips'}
              </button>

              {expandedCard === card.id && (
                <div className="card-tips">
                  <h4>Actionable Tips</h4>
                  <ul>
                    {card.tips.map((tip, j) => (
                      <li key={j}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="games-section anim-fade-up anim-delay-3">
        <h2 className="section-title">Interactive Wellness Games</h2>
        <p className="section-subtitle">Take a mental break with these calming activities</p>

        {activeGame === 'breathing' && (
          <div className="game-panel anim-scale">
            <BreathingExercise onClose={() => setActiveGame(null)} />
          </div>
        )}
        {activeGame === 'memory' && (
          <div className="game-panel anim-scale">
            <MemoryMatch onClose={() => setActiveGame(null)} />
          </div>
        )}

        {!activeGame && (
          <div className="game-cards">
            <button className="game-card breathing-card" onClick={() => setActiveGame('breathing')}>
              <span className="game-icon">&#127793;</span>
              <h3>Breathing Exercise</h3>
              <p>Follow a guided 4-4-6-2 breathing pattern to calm your nervous system in under 3 minutes.</p>
              <span className="game-cta">Start Now &rarr;</span>
            </button>
            <button className="game-card memory-card-game" onClick={() => setActiveGame('memory')}>
              <span className="game-icon">&#129504;</span>
              <h3>Memory Match</h3>
              <p>Train your focus and take a mindful break by matching wellness-themed emoji pairs.</p>
              <span className="game-cta">Start Now &rarr;</span>
            </button>
          </div>
        )}
      </section>

      <section className="wellness-disclaimer anim-fade-up">
        <div className="disclaimer-card">
          <strong>Remember:</strong> These techniques are general wellness suggestions and not a substitute
          for professional mental health support. If you are struggling, please reach out to a qualified
          counsellor or healthcare provider.
        </div>
      </section>
    </div>
  );
}
