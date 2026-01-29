import { db } from '../firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';

const CRITERIA_COLL = 'criteria';

// --- SERVICE KRITERIA ---

// 1. Ambil Semua Kriteria (Diurutkan berdasarkan Kode kalau bisa, atau kita sort di frontend)
export const getCriteriaData = async () => {
    try {
        const q = query(collection(db, CRITERIA_COLL), orderBy('code')); // Asumsi field 'code' ada
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        // Fallback jika index belum dibuat di Firestore
        const querySnapshot = await getDocs(collection(db, CRITERIA_COLL));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
};

// 2. Tambah Kriteria
export const addCriteria = async (data) => {
    try {
        await addDoc(collection(db, CRITERIA_COLL), data);
    } catch (error) {
        console.error("Error add criteria:", error);
        throw error;
    }
};

// 3. Update Kriteria
export const updateCriteria = async (id, data) => {
    try {
        const docRef = doc(db, CRITERIA_COLL, id);
        await updateDoc(docRef, data);
    } catch (error) {
        console.error("Error update criteria:", error);
        throw error;
    }
};

// 4. Hapus Kriteria
export const deleteCriteria = async (id) => {
    try {
        await deleteDoc(doc(db, CRITERIA_COLL, id));
    } catch (error) {
        console.error("Error delete criteria:", error);
        throw error;
    }
};


const PARAM_COLL = 'parameters';

// --- SERVICE PARAMETER ---

// 1. Ambil Parameter berdasarkan ID Kriteria
export const getParametersByCriteria = async (criteriaId) => {
    try {
        // Query where 'criteriaId' == selectedId
        // Kita filter manual di client side saja biar gampang kalau data dikit, 
        // atau pakai query firestore:
        const q = query(collection(db, PARAM_COLL), orderBy('score', 'asc'));
        const querySnapshot = await getDocs(q);
        
        const allParams = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Filter sesuai kriteria yang dipilih
        return allParams.filter(p => p.criteriaId === criteriaId);
    } catch (error) {
        console.error("Error get params:", error);
        return [];
    }
};

// 2. Tambah Parameter
export const addParameter = async (data) => {
    try {
        await addDoc(collection(db, PARAM_COLL), data);
    } catch (error) {
        console.error("Error add param:", error);
        throw error;
    }
};

// 3. Update Parameter
export const updateParameter = async (id, data) => {
    try {
        const docRef = doc(db, PARAM_COLL, id);
        await updateDoc(docRef, data);
    } catch (error) {
        console.error("Error update param:", error);
        throw error;
    }
};

// 4. Hapus Parameter
export const deleteParameter = async (id) => {
    try {
        await deleteDoc(doc(db, PARAM_COLL, id));
    } catch (error) {
        console.error("Error delete param:", error);
        throw error;
    }
};