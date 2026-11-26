import { useState, useSyncExternalStore } from 'react';
import { AuthContext } from './AuthContext.js';
import { GUEST_CREDENTIALS, GUEST_PROFILE, DEFAULT_AVATAR_ID, MAX_PROFILES } from '../config/authConfig.js';
import { AuthError, requestLogin } from '../services/authService.js';
import { endSession, getAuthState, startSession, subscribeAuth } from '../services/authStore.js';
import { queryClient } from '../services/queryClient.js';
import { getLockRemainingMs, registerFailedAttempt, resetLoginGuard } from '../utils/loginGuard.js';
import { getAccountId, removeAccountData } from '../utils/accountStorage.js';
import { readProfiles, saveProfiles } from '../utils/profileStorage.js';

// Maneja quién está dentro: iniciar/cerrar sesión, perfiles guardados en el dispositivo y el invitado.
function AuthProvider({ children }) {
  const { session, endReason } = useSyncExternalStore(subscribeAuth, getAuthState);
  const [profiles, setProfiles] = useState(readProfiles);

  const commitProfiles = (updater) =>
    setProfiles((current) => {
      const next = updater(current);
      saveProfiles(next);
      return next;
    });

  const signIn = async ({ username, password, remember = false, displayName, avatarId, customImage }) => {
    const lockMs = getLockRemainingMs();
    if (lockMs > 0) {
      throw new AuthError('locked', `Demasiados intentos fallidos. Espera ${Math.ceil(lockMs / 1000)} s.`);
    }

    let result;
    try {
      result = await requestLogin(username, password);
    } catch (error) {
      if (error instanceof AuthError && error.code === 'bad_credentials') registerFailedAttempt();
      throw error;
    }

    resetLoginGuard();
    const accountId = getAccountId(result.username);
    const existing = profiles.find((profile) => profile.accountId === accountId);
    if (!existing && profiles.length >= MAX_PROFILES) {
      throw new AuthError('profile_limit', `Solo se pueden guardar ${MAX_PROFILES} perfiles en este dispositivo.`);
    }

    commitProfiles((current) => {
      const profile = {
        accountId,
        username: result.username,
        displayName: displayName?.trim() || existing?.displayName || result.username,
        avatarId: avatarId ?? existing?.avatarId ?? DEFAULT_AVATAR_ID,
        customImage: customImage === undefined ? (existing?.customImage ?? null) : customImage,
        lastLoginAt: Date.now(),
      };
      return existing
        ? current.map((item) => (item.accountId === accountId ? profile : item))
        : [...current, profile];
    });

    queryClient.clear(); // nada de la cuenta anterior debe quedar en memoria
    startSession({ ...result, remember, isGuest: false });
  };

  // Las credenciales del invitado salen de la configuración, nunca de lo que haya en pantalla
  const signInAsGuest = async () => {
    const result = await requestLogin(GUEST_CREDENTIALS.username, GUEST_CREDENTIALS.password).catch((error) => {
      if (error instanceof AuthError && error.code === 'bad_credentials') {
        throw new AuthError('guest_unavailable', 'La cuenta de invitado no está disponible en este servidor.');
      }
      throw error;
    });
    queryClient.clear();
    startSession({ ...result, remember: false, isGuest: true });
  };

  const signOut = () => {
    queryClient.clear();
    endSession('signed_out');
  };

  const updateProfile = (accountId, changes) =>
    commitProfiles((current) =>
      current.map((profile) => (profile.accountId === accountId ? { ...profile, ...changes } : profile)),
    );

  // Olvidar un perfil borra también su configuración local de este dispositivo
  const forgetProfile = (accountId) => {
    removeAccountData(accountId);
    commitProfiles((current) => current.filter((profile) => profile.accountId !== accountId));
  };

  let activeProfile = null;
  if (session?.isGuest) activeProfile = GUEST_PROFILE;
  else if (session) {
    const accountId = getAccountId(session.username);
    activeProfile =
      profiles.find((profile) => profile.accountId === accountId) ?? {
        accountId,
        username: session.username,
        displayName: session.username,
        avatarId: DEFAULT_AVATAR_ID,
        customImage: null,
      };
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isGuest: Boolean(session?.isGuest),
        profiles,
        activeProfile,
        endReason,
        signIn,
        signInAsGuest,
        signOut,
        updateProfile,
        forgetProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
