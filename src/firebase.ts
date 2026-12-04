import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { CareerState } from './types/game';

export const OWNER_EMAIL = 'anugerahuggah3@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function isVerifiedOwnerUser(user: User | null): boolean {
  if (!user) return false;
  return user.email === OWNER_EMAIL && user.emailVerified === true;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export async function ensureManagerAndOwnerRecords(
  user: User,
  activeCareerId: string
): Promise<boolean> {
  const uid = user.uid;
  const userDocPath = `users/${uid}`;
  let isOwner = isVerifiedOwnerUser(user);

  if (isOwner) {
    const adminPath = `admins/${uid}`;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (!adminSnap.exists()) {
        await setDoc(doc(db, 'admins', uid), {
          uid,
          role: 'owner',
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, adminPath);
    }
  } else {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (adminSnap.exists()) {
        isOwner = true;
      }
    } catch {
      isOwner = false;
    }
  }

  try {
    const profileRef = doc(db, 'users', uid);
    const profileSnap = await getDoc(profileRef);
    const safeName = (user.displayName || 'Zuya Manager').slice(0, 80);

    if (!profileSnap.exists()) {
      await setDoc(profileRef, {
        uid,
        displayName: safeName,
        activeCareerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        profileRef,
        {
          displayName: safeName,
          activeCareerId,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userDocPath);
  }

  return isOwner;
}

export async function loadActiveCareerFromCloud(
  user: User
): Promise<CareerState | null> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  try {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    if (!profileSnap.exists()) return null;
    const activeCareerId = profileSnap.data().activeCareerId as string | undefined;
    if (!activeCareerId) return null;

    const careerPath = `users/${uid}/careers/${activeCareerId}`;
    try {
      const careerSnap = await getDoc(doc(db, 'users', uid, 'careers', activeCareerId));
      if (!careerSnap.exists()) return null;
      const data = careerSnap.data();
      return (data.careerState as CareerState) || null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, careerPath);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
}

export async function saveCareerToCloud(
  user: User,
  career: CareerState,
  isOwner: boolean
): Promise<void> {
  const uid = user.uid;
  const careerId = career.id || 'career_main';
  const careerPath = `users/${uid}/careers/${careerId}`;

  await ensureManagerAndOwnerRecords(user, careerId);

  const sanitizedCareer: CareerState = {
    ...career,
    id: careerId,
    clubName: career.clubName.slice(0, 64),
    infiniteEuro: isOwner ? career.infiniteEuro : false,
    ownerFreeTransfers: isOwner ? career.ownerFreeTransfers : false,
    ownerVictoryBoost: isOwner ? career.ownerVictoryBoost : false,
    budgetEuro: isOwner
      ? Math.min(Math.max(0, Math.round(career.budgetEuro)), 999999999999)
      : Math.min(Math.max(0, Math.round(career.budgetEuro)), 2000000000),
    // Keep fixture events concise for lightweight cloud snapshots
    fixtures: career.fixtures.map((f) => ({
      ...f,
      events: f.played ? f.events.slice(0, 12) : [],
    })),
    recentFinances: career.recentFinances.slice(0, 20),
  };

  try {
    const careerRef = doc(db, 'users', uid, 'careers', careerId);
    const existingSnap = await getDoc(careerRef);

    const payload = {
      id: careerId,
      ownerId: uid,
      clubId: sanitizedCareer.clubId,
      clubName: sanitizedCareer.clubName,
      leagueId: sanitizedCareer.leagueId,
      season: sanitizedCareer.season,
      currentMatchday: sanitizedCareer.currentMatchday,
      budgetEuro: sanitizedCareer.budgetEuro,
      infiniteEuro: sanitizedCareer.infiniteEuro,
      ownerFreeTransfers: sanitizedCareer.ownerFreeTransfers,
      ownerVictoryBoost: sanitizedCareer.ownerVictoryBoost,
      formation: sanitizedCareer.formation,
      mentality: sanitizedCareer.mentality,
      stadiumLevel: sanitizedCareer.stadiumLevel,
      trainingLevel: sanitizedCareer.trainingLevel,
      academyLevel: sanitizedCareer.academyLevel,
      medicalLevel: sanitizedCareer.medicalLevel,
      sponsorLevel: sanitizedCareer.sponsorLevel,
      careerState: sanitizedCareer,
      createdAt: existingSnap.exists()
        ? existingSnap.data().createdAt
        : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(careerRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, careerPath);
  }
}
