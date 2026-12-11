import { createContext, useContext, useEffect, useState } from 'react';

const AppContext = createContext(null);
const STORAGE_KEY = 'sep_react_static_v1';

const SEED_STATE = {
  theme: 'light',
  user: null,
  skills: [
    {
      id: 's1',
      ownerId: 'u-maya',
      ownerName: 'Maya Lin',
      department: 'Product Design',
      title: 'UI Design & Figma Basics',
      category: 'Design',
      level: 'Beginner',
      format: 'Online',
      availability: 'Weekends',
      description: 'Learn layout fundamentals, color harmony, and interactive prototyping in Figma.',
      rating: 5.0,
      reviewCount: 3
    },
    {
      id: 's2',
      ownerId: 'u-arjun',
      ownerName: 'Arjun Patel',
      department: 'Computer Science',
      title: 'JavaScript & React Foundations',
      category: 'Technology',
      level: 'Intermediate',
      format: 'Online',
      availability: 'Weekday evenings',
      description: 'Build interactive web apps with clean components, hooks, and state management.',
      rating: 4.8,
      reviewCount: 2
    },
    {
      id: 's3',
      ownerId: 'u-sofia',
      ownerName: 'Sofia Alvarez',
      department: 'Arts & Humanities',
      title: 'Conversational Spanish',
      category: 'Languages',
      level: 'Beginner',
      format: 'Online',
      availability: 'Afternoons',
      description: 'Practice everyday Spanish through friendly 30-minute conversations.',
      rating: 4.9,
      reviewCount: 4
    },
    {
      id: 's4',
      ownerId: 'u-sofia',
      ownerName: 'Sofia Alvarez',
      department: 'Arts & Humanities',
      title: 'Acoustic Guitar Chords & Rhythm',
      category: 'Music',
      level: 'Beginner',
      format: 'Both',
      availability: 'Saturdays',
      description: 'Master your first 6 chords and strum along to your favorite songs with confidence.',
      rating: 5.0,
      reviewCount: 5
    },
    {
      id: 's5',
      ownerId: 'u-noah',
      ownerName: 'Noah Kim',
      department: 'Data Analytics',
      title: 'Python for Everyday Automation',
      category: 'Technology',
      level: 'Advanced',
      format: 'Online',
      availability: 'Wed & Thu evenings',
      description: 'Automate spreadsheets, file organization, and daily tasks using clear Python.',
      rating: 4.7,
      reviewCount: 2
    }
  ],
  mySkills: [],
  skillsWanted: ['UI Design & Figma Basics', 'Acoustic Guitar Chords & Rhythm'],
  requests: [
    {
      id: 'req-1',
      partnerName: 'Maya Lin',
      partnerDepartment: 'Product Design',
      partnerContact: '@mayalin.design',
      skillTitle: 'UI Design & Figma Basics',
      direction: 'incoming',
      status: 'accepted',
      iSharedContact: false,
      partnerSharedContact: true,
      messages: [
        {
          id: 'm1',
          mine: false,
          sender: 'Maya Lin',
          text: 'Welcome! Excited to swap skills—when are you free for a 30-min Figma intro?'
        }
      ],
      review: null
    },
    {
      id: 'req-2',
      partnerName: 'Sofia Alvarez',
      partnerDepartment: 'Arts & Humanities',
      partnerContact: '@sofia.strums',
      skillTitle: 'Conversational Spanish',
      direction: 'incoming',
      status: 'pending',
      iSharedContact: false,
      partnerSharedContact: false,
      messages: [],
      review: null
    }
  ],
  reviews: [
    {
      id: 'rev-1',
      partnerName: 'Maya Lin',
      fromName: 'Arjun Patel',
      rating: 5,
      comment: 'Maya explains layout and spacing so clearly—I built my first wireframe in one session!'
    }
  ]
};

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...SEED_STATE, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return SEED_STATE;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const toggleTheme = () =>
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));

  const login = ({ name, email, department = 'Computer Science', provider = 'email' }) =>
    setState((prev) => ({
      ...prev,
      user: {
        name: name || email.split('@')[0],
        email,
        department,
        photoUrl: '',
        interests: ['Design', 'Music', 'Coding'],
        bio: 'Curious learner excited to share skills and learn something new!',
        contactHandle: '@learner.handle',
        provider
      }
    }));

  const logout = () => setState((prev) => ({ ...prev, user: null }));

  const updateProfile = (updates) =>
    setState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, ...updates } : null
    }));

  const addMySkill = (skill) =>
    setState((prev) => ({
      ...prev,
      mySkills: [{ ...skill, id: `ms-${Date.now()}` }, ...prev.mySkills]
    }));

  const updateMySkill = (id, updates) =>
    setState((prev) => ({
      ...prev,
      mySkills: prev.mySkills.map((s) => (s.id === id ? { ...s, ...updates } : s))
    }));

  const deleteMySkill = (id) =>
    setState((prev) => ({
      ...prev,
      mySkills: prev.mySkills.filter((s) => s.id !== id)
    }));

  const addWantedSkill = (skillName) =>
    setState((prev) => ({
      ...prev,
      skillsWanted: prev.skillsWanted.includes(skillName)
        ? prev.skillsWanted
        : [...prev.skillsWanted, skillName]
    }));

  const removeWantedSkill = (skillName) =>
    setState((prev) => ({
      ...prev,
      skillsWanted: prev.skillsWanted.filter((w) => w !== skillName)
    }));

  const sendConnectionRequest = (partnerName, skillTitle, introMessage, partnerDepartment = 'Community') =>
    setState((prev) => ({
      ...prev,
      requests: [
        {
          id: `req-${Date.now()}`,
          partnerName,
          partnerDepartment,
          partnerContact: `@${partnerName.toLowerCase().replace(/\s+/g, '')}`,
          skillTitle,
          direction: 'outgoing',
          status: 'pending',
          iSharedContact: false,
          partnerSharedContact: false,
          messages: introMessage
            ? [{ id: `m-${Date.now()}`, mine: true, sender: prev.user?.name || 'You', text: introMessage }]
            : [],
          review: null
        },
        ...prev.requests
      ]
    }));

  const updateRequestStatus = (id, status) =>
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => {
        if (r.id !== id) return r;
        const nextMessages =
          status === 'accepted'
            ? [
                ...r.messages,
                {
                  id: `m-${Date.now()}`,
                  mine: true,
                  sender: prev.user?.name || 'You',
                  text: `Accepted the skill exchange for "${r.skillTitle}"!`
                }
              ]
            : r.messages;
        return { ...r, status, messages: nextMessages };
      })
    }));

  const toggleShareContact = (id) =>
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === id ? { ...r, iSharedContact: !r.iSharedContact } : r
      )
    }));

  const sendMessage = (requestId, text) =>
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              messages: [
                ...r.messages,
                { id: `m-${Date.now()}`, mine: true, sender: prev.user?.name || 'You', text }
              ]
            }
          : r
      )
    }));

  const submitReview = (requestId, rating, comment) =>
    setState((prev) => {
      const target = prev.requests.find((r) => r.id === requestId);
      if (!target) return prev;
      return {
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === requestId ? { ...r, review: { rating, comment } } : r
        ),
        reviews: [
          {
            id: `rev-${Date.now()}`,
            partnerName: target.partnerName,
            fromName: prev.user?.name || 'You',
            rating,
            comment
          },
          ...prev.reviews
        ]
      };
    });

  return (
    <AppContext.Provider
      value={{
        ...state,
        toggleTheme,
        login,
        logout,
        updateProfile,
        addMySkill,
        updateMySkill,
        deleteMySkill,
        addWantedSkill,
        removeWantedSkill,
        sendConnectionRequest,
        updateRequestStatus,
        toggleShareContact,
        sendMessage,
        submitReview
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
