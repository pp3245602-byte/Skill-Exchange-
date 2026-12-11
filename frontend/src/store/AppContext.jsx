import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { checkHealth, createItem, deleteItem, fetchItems, mapApiItemToSkill } from '../api/itemsApi';

const AppContext = createContext(null);
const STORAGE_KEY = 'sep_react_static_v1';

const SEED_STATE = {
  theme: 'light',
  user: null,
  skills: [],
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
      if (saved) {
        const parsed = JSON.parse(saved);
        // Never hydrate skills from localStorage; skills must come strictly from SQLite via /api/items
        return { ...SEED_STATE, ...parsed, skills: [] };
      }
    } catch {
      // ignore storage errors
    }
    return SEED_STATE;
  });

  const [apiStatus, setApiStatus] = useState('checking');
  const [apiError, setApiError] = useState('');
  const [loadingSkills, setLoadingSkills] = useState(true);

  const refreshSkills = useCallback(async () => {
    setLoadingSkills(true);
    try {
      await checkHealth();
      const items = await fetchItems();
      const mapped = items.map(mapApiItemToSkill);
      setApiStatus('online');
      setApiError('');
      setState((prev) => ({
        ...prev,
        skills: mapped
      }));
    } catch (err) {
      setApiStatus('offline');
      setApiError(err.message || 'Backend API unreachable');
      setState((prev) => ({
        ...prev,
        skills: []
      }));
    } finally {
      setLoadingSkills(false);
    }
  }, []);

  useEffect(() => {
    refreshSkills();
  }, [refreshSkills]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    try {
      const { skills: _omitSkills, ...persistable } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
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

  const addMySkill = async (skill) => {
    try {
      const created = await createItem({
        title: skill.title,
        category: skill.category,
        level: skill.level,
        description: skill.description,
        mentor_name: state.user?.name || 'Community Member'
      });
      const mapped = {
        ...mapApiItemToSkill(created),
        format: skill.format || 'Online'
      };
      setApiStatus('online');
      setApiError('');
      setState((prev) => ({
        ...prev,
        mySkills: [mapped, ...prev.mySkills],
        skills: [mapped, ...prev.skills]
      }));
      return mapped;
    } catch (err) {
      setApiStatus('offline');
      setApiError(err.message || 'Saved locally (backend unreachable)');
      const fallback = { ...skill, id: `ms-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        mySkills: [fallback, ...prev.mySkills]
      }));
      return fallback;
    }
  };

  const updateMySkill = (id, updates) =>
    setState((prev) => ({
      ...prev,
      mySkills: prev.mySkills.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      skills: prev.skills.map((s) => (s.id === id ? { ...s, ...updates } : s))
    }));

  const deleteMySkill = async (id) => {
    const target = state.mySkills.find((s) => s.id === id) || state.skills.find((s) => s.id === id);
    if (target?.apiId) {
      try {
        await deleteItem(target.apiId);
        setApiStatus('online');
        setApiError('');
      } catch (err) {
        setApiError(err.message || 'Failed to delete from backend');
      }
    }
    setState((prev) => ({
      ...prev,
      mySkills: prev.mySkills.filter((s) => s.id !== id),
      skills: prev.skills.filter((s) => s.id !== id)
    }));
  };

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
        apiStatus,
        apiError,
        loadingSkills,
        refreshSkills,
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
