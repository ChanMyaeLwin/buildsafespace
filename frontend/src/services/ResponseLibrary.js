// Response Library with English and Myanmar translations
// Rule: emoji (optional), min_score, max_score, tags (optional array)
// Logic: Find matches -> Pick random or highest specificity

export const RESPONSE_LIBRARY = [
  {
    id: 'crisis_low',
    rules: { max_score: 1 },
    content: {
      en: {
        title: "It's okay not to be okay.",
        body: "You are going through a tough time. Please remember you are safe here. Consider reaching out to a trusted contact.",
        action: "Call Emergency Contact",
        type: "crisis"
      },
      my: {
        title: "အဆင်မပြေဖြစ်နေတာ အဆင်ပြေပါတယ်။",
        body: "သင်ခက်ခဲတဲ့အချိန်တစ်ခုကို ဖြတ်သန်းနေရပါတယ်။ ဒီမှာသင်လုံခြုံမှုရှိတယ်ဆိုတာ သတိရပေးပါ။ ယုံကြည်ရတဲ့သူတစ်ယောက်ကို ဆက်သွယ်ကြည့်ပါ။",
        action: "အရေးပေါ်အဆက်အသွယ်ခေါ်ရန်",
        type: "crisis"
      }
    }
  },
  {
    id: 'anxious_mid',
    rules: { tags: ['anxious', 'scared'], min_score: 2, max_score: 3 },
    content: {
      en: {
        title: "Breathe with me.",
        body: "Anxiety can feel overwhelming. Let's take a moment to ground ourselves. 4-7-8 breathing can help.",
        action: "Start Breathing Exercise",
        type: "action"
      },
      my: {
        title: "အသက်ပြင်းပြင်းရှူလိုက်ပါ။",
        body: "စိုးရိမ်ပူပန်မှုတွေက ကြီးမားနိုင်ပါတယ်။ စိတ်တည်ငြိမ်အောင် အသက်ရှူလေ့ကျင့်ခန်း (4-7-8) အတူတူလုပ်ကြည့်ရအောင်။",
        action: "အသက်ရှူလေ့ကျင့်ခန်းစရန်",
        type: "action"
      }
    }
  },
  {
    id: 'angry_mid',
    rules: { emoji: '😡', min_score: 1, max_score: 3 },
    content: {
      en: {
        title: "Release the heat.",
        body: "Anger is a valid emotion protecting you. Try to release it physically safely - maybe squeeze a pillow or write it down.",
        action: "Open Journal",
        type: "action"
      },
      my: {
        title: "ဒေါသကို ဖြေဖျောက်လိုက်ပါ။",
        body: "ဒေါသဖြစ်တာက သင့်ကိုကာကွယ်ပေးတဲ့ စိတ်ခံစားမှုတစ်ခုပါ။ ခေါင်းအုံးကိုညှစ်တာဖြစ်ဖြစ်၊ စာရေးချလိုက်တာဖြစ်ဖြစ် လုပ်ကြည့်ပါ။",
        action: "ဒိုင်ယာရီရေးမယ်",
        type: "action"
      }
    }
  },
  {
    id: 'happy_high',
    rules: { min_score: 4 },
    content: {
      en: {
        title: "Glad you're feeling good!",
        body: "Hold onto this feeling. What made you smile today? Keeping a record helps on rainy days.",
        action: "Save to Journal",
        type: "validate"
      },
      my: {
        title: "ပျော်ရွှင်နေတာ ဝမ်းသာပါတယ်။",
        body: "ဒီခံစားချက်လေးကို ထိန်းသိမ်းထားနော်။ ဒီနေ့ဘာက သင့်ကိုပြုံးစေခဲ့တာလဲ။ မှတ်တမ်းတင်ထားလိုက်ပါ။",
        action: "မှတ်တမ်းတင်မယ်",
        type: "validate"
      }
    }
  },
  {
    id: 'default',
    rules: {}, // Fallback
    content: {
      en: {
        title: "I hear you.",
        body: "Thanks for checking in. Your feelings matter.",
        action: "Continue",
        type: "validate"
      },
      my: {
        title: "ကြားသိရပါတယ်။",
        body: "အခုလိုပြောပြပေးလို့ ကျေးဇူးပါ။ သင့်ခံစားချက်တွေက အရေးကြီးပါတယ်။",
        action: "ဆက်သွားရန်",
        type: "validate"
      }
    }
  }
];

export const getResponse = (score, emoji, tags = [], lang = 'en') => {
  // Simple scoring logic: find first matching rule
  // In a real app, we might score matches by specificity
  const match = RESPONSE_LIBRARY.find(item => {
    const r = item.rules;
    if (r.min_score && score < r.min_score) return false;
    if (r.max_score && score > r.max_score) return false;
    if (r.emoji && r.emoji !== emoji) return false;
    if (r.tags && !r.tags.some(t => tags.includes(t))) return false;
    return true;
  }) || RESPONSE_LIBRARY.find(i => i.id === 'default');

  return match.content[lang] || match.content['en'];
};
