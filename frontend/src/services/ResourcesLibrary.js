// Mental health resources and coping strategies
// All client-side, no server needed
export const RESOURCES = {
  crisis: [
    {
      id: 'crisis_1',
      title: '988 Suicide & Crisis Lifeline',
      description: 'The Lifeline provides 24/7, free and confidential support for people in distress. Call or text 988 or chat',
      phone: '988',
      url: 'https://988lifeline.org',
      available: '24/7',
      icon: '📞'
    },
    {
      id: 'crisis_2',
      title: 'RAINN (Rape, Abuse & Incest National Network)',
      description: 'Free, confidential, 24/7 help is available. Call 1-800-656-4673 or visit online.rainn.org to chat with a support specialist.',
      phone: '1-800-656-4673',
      url: 'https://www.rainn.org',
      available: '24/7',
      icon: '🆘'
    },
    {
      id: 'crisis_3',
      title: 'Crisis Text Line',
      description: 'If you are in crisis, text CONVO to 741741 in the US for free, confidential, 24/7, support.',
      phone: '741741',
      url: 'https://www.crisistextline.org',
      available: '24/7',
      icon: '💬'
    },
    {
      id: 'crisis_4',
      title: 'TrevorLifeline',
      description: 'The Trevor Project\'s free and confidential phone support for LGBTQ youth is available 24/7. Call 1 (866) 488-7386',
      phone: '1-866-488-7386',
      url: 'https://www.thetrevorproject.org',
      available: '24/7',
      icon: '🏳️‍🌈'
    },
    {
      id: 'crisis_5',
      title: 'Myanmar Mental Health Helpline',
      description: 'Myanmar mental health support and counseling services (ကျန်းမာရေး ဝန်ဆောင်မှု)',
      phone: '09-261654321',
      available: 'Mon-Fri 9AM-5PM',
      icon: '🇲🇲'
    },
    {
      id: 'crisis_6',
      title: 'International Association for Suicide Prevention',
      description: 'Find help in your country',
      url: 'https://www.iasp.info/resources/Crisis_Centres/',
      available: 'International',
      icon: '🌍'
    }
  ],

  copingStrategies: [
    {
      id: 'coping_1',
      category: 'Anxiety',
      title: '5-4-3-2-1 Grounding',
      description: 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste',
      icon: '🌳',
      steps: [
        'Find a comfortable position',
        'Take a deep breath',
        'Name 5 things you can see',
        'Name 4 things you can touch',
        'Name 3 things you can hear',
        'Name 2 things you can smell',
        'Name 1 thing you can taste'
      ]
    },
    {
      id: 'coping_2',
      category: 'Stress',
      title: 'Box Breathing',
      description: 'Breathe in 4, hold 4, out 4, hold 4',
      icon: '🌬️',
      steps: [
        'Sit comfortably with your back straight',
        'Breathe in through your nose for 4 counts',
        'Hold your breath for 4 counts',
        'Breathe out through your mouth for 4 counts',
        'Hold empty for 4 counts',
        'Repeat 4-5 times'
      ]
    },
    {
      id: 'coping_3',
      category: 'Overwhelm',
      title: 'Progressive Muscle Relaxation',
      description: 'Tense and release muscle groups',
      icon: '💪',
      steps: [
        'Find a quiet space',
        'Tense your toes for 5 seconds, then release',
        'Move up to calves, thighs, stomach',
        'Continue with hands, arms, shoulders',
        'Finish with face and jaw',
        'Notice the difference between tension and relaxation'
      ]
    },
    {
      id: 'coping_4',
      category: 'Sadness',
      title: 'Gratitude Practice',
      description: 'List 3 things you\'re grateful for',
      icon: '🙏',
      steps: [
        'Take a moment to pause',
        'Think of 3 things you\'re grateful for today',
        'They can be small (a warm cup of tea) or big',
        'Write them down or say them out loud',
        'Notice how you feel'
      ]
    },
    {
      id: 'coping_5',
      category: 'Anger',
      title: 'Timeout Technique',
      description: 'Step away and cool down',
      icon: '⏸️',
      steps: [
        'Recognize you\'re feeling angry',
        'Say "I need a moment" and step away',
        'Take 10 deep breaths',
        'Splash cold water on your face',
        'Return when you feel calmer'
      ]
    },
    {
      id: 'coping_6',
      category: 'Sleep',
      title: '4-7-8 Breathing',
      description: 'Breathing technique for better sleep',
      icon: '😴',
      steps: [
        'Lie down comfortably',
        'Breathe in through nose for 4 counts',
        'Hold breath for 7 counts',
        'Exhale completely through mouth for 8 counts',
        'Repeat 3-4 times'
      ]
    },
    {
      id: 'coping_7',
      category: 'Mindfulness',
      title: 'Vipassana Meditation (ဝိပဿနာ)',
      description: 'Traditional Myanmar meditation practice',
      icon: '🧘',
      steps: [
        'Sit in a comfortable position',
        'Focus on your breath (အသက်ရှူခြင်းကို အာရုံစိုက်ပါ)',
        'Observe sensations without judgment',
        'Notice thoughts come and go',
        'Return focus to breath when distracted',
        'Practice for 10-20 minutes daily'
      ]
    },
    {
      id: 'coping_8',
      category: 'Stress',
      title: 'Metta Meditation (မေတ္တာ)',
      description: 'Loving-kindness meditation',
      icon: '💝',
      steps: [
        'Sit comfortably and close your eyes',
        'Think "May I be happy, may I be healthy"',
        'Extend to loved ones: "May you be happy"',
        'Extend to neutral people',
        'Extend to difficult people',
        'Extend to all beings'
      ]
    }
  ],

  articles: [
    {
      id: 'article_1',
      title: 'Understanding Anxiety',
      category: 'Education',
      summary: 'Learn about anxiety, its symptoms, and how to manage it',
      icon: '📚',
      content: `Anxiety is a normal response to stress, but when it becomes overwhelming, it can interfere with daily life. Common symptoms include racing thoughts, rapid heartbeat, and difficulty concentrating. Remember: anxiety is treatable, and you're not alone.`
    },
    {
      id: 'article_2',
      title: 'Building Resilience',
      category: 'Self-Help',
      summary: 'Develop skills to bounce back from challenges',
      icon: '💪',
      content: `Resilience is the ability to adapt to difficult situations. Build it by maintaining connections, practicing self-care, setting realistic goals, and learning from past experiences. Small steps lead to big changes.`
    },
    {
      id: 'article_3',
      title: 'The Power of Journaling',
      category: 'Techniques',
      summary: 'How writing can improve mental health',
      icon: '✍️',
      content: `Journaling helps process emotions, reduce stress, and gain clarity. Write freely without judgment. Try prompts like "Today I feel..." or "I'm grateful for..." Make it a daily habit for best results.`
    },
    {
      id: 'article_4',
      title: 'When to Seek Professional Help',
      category: 'Guidance',
      summary: 'Signs it\'s time to talk to a therapist',
      icon: '🩺',
      content: `Consider professional help if: feelings persist for weeks, interfere with daily life, you have thoughts of self-harm, or you feel overwhelmed. Therapy is a sign of strength, not weakness.`
    },
    {
      id: 'article_5',
      title: 'Mental Health in Myanmar Culture',
      category: 'Culture',
      summary: 'Understanding mental health in Myanmar context (မြန်မာ့ယဉ်ကျေးမှု)',
      icon: '🇲🇲',
      content: `Mental health is increasingly recognized in Myanmar. Traditional practices like meditation (ဝိပဿနာ) and community support are valuable. It's okay to seek help - taking care of your mind is as important as physical health. Remember: စိတ်ကျန်းမာရေးက အရေးကြီးပါတယ်။`
    },
    {
      id: 'article_6',
      title: 'Mindfulness in Daily Life',
      category: 'Practice',
      summary: 'Bringing awareness to everyday activities',
      icon: '🌸',
      content: `Mindfulness means being present. Practice while eating, walking, or washing dishes. Notice colors, sounds, sensations. This ancient practice, rooted in Buddhist tradition, helps reduce stress and increase peace. Start with 5 minutes daily.`
    }
  ],

  affirmations: [
    'I am worthy of love and respect',
    'I am doing my best, and that is enough',
    'I choose to focus on what I can control',
    'I am stronger than my challenges',
    'I deserve peace and happiness',
    'I am allowed to take up space',
    'I trust myself to handle whatever comes',
    'I am growing and learning every day',
    'I am not defined by my past',
    'I choose hope over fear',
    'I am enough, just as I am',
    'I give myself permission to rest',
    'I am proud of how far I\'ve come',
    'I am capable of change',
    'I choose self-compassion over self-criticism'
  ]
};

export const ResourcesLibrary = {
  // Get crisis resources
  getCrisisResources: () => RESOURCES.crisis,

  // Get coping strategies by category
  getCopingStrategies: (category = null) => {
    if (category) {
      return RESOURCES.copingStrategies.filter(s => s.category === category);
    }
    return RESOURCES.copingStrategies;
  },

  // Get all categories
  getCategories: () => {
    return [...new Set(RESOURCES.copingStrategies.map(s => s.category))];
  },

  // Get articles
  getArticles: (category = null) => {
    if (category) {
      return RESOURCES.articles.filter(a => a.category === category);
    }
    return RESOURCES.articles;
  },

  // Get random affirmation
  getRandomAffirmation: () => {
    return RESOURCES.affirmations[Math.floor(Math.random() * RESOURCES.affirmations.length)];
  },

  // Get daily affirmation (same one per day)
  getDailyAffirmation: () => {
    const today = new Date().toDateString();
    const hash = today.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hash % RESOURCES.affirmations.length;
    return RESOURCES.affirmations[index];
  },

  // Search resources
  searchResources: (query) => {
    const lowerQuery = query.toLowerCase();
    const results = {
      strategies: RESOURCES.copingStrategies.filter(s => 
        s.title.toLowerCase().includes(lowerQuery) ||
        s.description.toLowerCase().includes(lowerQuery) ||
        s.category.toLowerCase().includes(lowerQuery)
      ),
      articles: RESOURCES.articles.filter(a =>
        a.title.toLowerCase().includes(lowerQuery) ||
        a.summary.toLowerCase().includes(lowerQuery) ||
        a.category.toLowerCase().includes(lowerQuery)
      )
    };
    return results;
  }
};
