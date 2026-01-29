import { db } from '../firebase';
import { collection, getDocs, addDoc, updateDoc, doc, query, where, writeBatch, orderBy, deleteDoc } from 'firebase/firestore';

const PERIOD_COLL = 'periods';
const ARCHIVE_COLL = 'history_archives'; // COLLECTION BARU UNTUK ARSIP

// --- BAGIAN PERIODE (WADAH) ---

export const getPeriods = async () => {
    try {
        const q = query(collection(db, PERIOD_COLL), orderBy('startDate', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        // Fallback
        const querySnapshot = await getDocs(collection(db, PERIOD_COLL));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
};

export const getActivePeriod = async () => {
    const q = query(collection(db, PERIOD_COLL), where("isActive", "==", true));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return null;
    return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
};

export const createNewPeriod = async (data) => {
    const batch = writeBatch(db);
    const activeQ = query(collection(db, PERIOD_COLL), where("isActive", "==", true));
    const activeSnapshot = await getDocs(activeQ);

    activeSnapshot.forEach((docSnap) => {
        batch.update(doc(db, PERIOD_COLL, docSnap.id), { isActive: false, status: 'Closed' });
    });

    const newDocRef = doc(collection(db, PERIOD_COLL));
    batch.set(newDocRef, { ...data, isActive: true, status: 'Open', createdAt: new Date().toISOString() });
    await batch.commit();
    return newDocRef.id;
};

// --- BAGIAN ARSIP (PENILAIAN & KOMPARASI) ---

// 1. AMBIL SEMUA ARSIP DALAM 1 PERIODE
export const getArchivesByPeriod = async (periodId) => {
    try {
        const q = query(collection(db, ARCHIVE_COLL), where("periodId", "==", periodId));
        const querySnapshot = await getDocs(q);
        let data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Sort manual by date descending (Terbaru diatas)
        return data.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    } catch (error) {
        console.error("Error get archives:", error);
        return [];
    }
};

// [BARU] AMBIL SEMUA ARSIP (UNTUK MODE HYBRID)
export const getAllArchives = async () => {
    try {
        // Ambil semua data urut waktu terbaru
        const q = query(collection(db, ARCHIVE_COLL), orderBy('savedAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error get all archives:", error);
        // Fallback jika index belum ready
        const querySnapshot = await getDocs(collection(db, ARCHIVE_COLL));
        let data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return data.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    }
};

// 2. SIMPAN PENILAIAN BARU (KARTU PUTIH)
export const saveAssessment = async (periodId, title, snapshotData) => {
    try {
        await addDoc(collection(db, ARCHIVE_COLL), {
            type: 'ASSESSMENT', // Tipe Putih
            periodId: periodId,
            name: title,
            savedAt: new Date().toISOString(),
            data: snapshotData // Hasil Ranking Lengkap
        });
        
        // Update flag di periode biar tau kalau periode ini ada isinya
        await updateDoc(doc(db, PERIOD_COLL, periodId), { hasResult: true });
    } catch (error) {
        throw error;
    }
};

// 3. SIMPAN KOMPARASI BARU (KARTU EMAS)
export const saveComparison = async (periodId, title, selectedArchives) => {
    try {
        await addDoc(collection(db, ARCHIVE_COLL), {
            type: 'COMPARISON', // Tipe Emas
            periodId: periodId,
            name: title,
            savedAt: new Date().toISOString(),
            // Data ringkasan untuk grafik
            summaryData: selectedArchives.map(arc => ({
                sourceName: arc.name,
                winnerName: arc.data.topRanking[0].name,
                winnerScore: arc.data.topRanking[0].v,
                price: arc.data.topRanking[0].price
            }))
        });
    } catch (error) {
        throw error;
    }
};

// 4. HAPUS ARSIP
export const deleteArchive = async (id) => {
    await deleteDoc(doc(db, ARCHIVE_COLL, id));
};