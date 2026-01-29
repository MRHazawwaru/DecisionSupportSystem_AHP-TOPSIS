import { db } from '../firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';

// --- TAMBAHAN DEBUGGING ---
console.log("Cek Objek DB:", db);
console.log("Cek Project ID:", db?._databaseId?.projectId);

const COLLECTION_NAME = 'saas_alternatives';

// 1. AMBIL SEMUA DATA
export const getSaasData = async () => {
    try {
        console.log("Mengambil data dari Firestore..."); // Debug Log
        const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
        // Mapping data dari Firestore format ke format App kita
        const data = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        console.log("Data berhasil diambil:", data); // Debug Log
        return data;
    } catch (error) {
        console.error("Error getting documents: ", error);
        alert("Gagal ambil data: " + error.message); // Tampilkan Alert ke user
        throw error;
    }
};

// 2. TAMBAH DATA BARU
export const addSaasData = async (data) => {
    try {
        console.log("Mencoba menyimpan data baru:", data);
        
        // Kita paksa timeout 10 detik kalau firebase gak ngerespon
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Koneksi ke Firebase Timeout (10s)")), 10000)
        );

        const addPromise = addDoc(collection(db, COLLECTION_NAME), data);

        // Balapan: Mana duluan, Simpan sukses atau Timeout?
        const docRef = await Promise.race([addPromise, timeoutPromise]);
        
        console.log("Berhasil disimpan dengan ID: ", docRef.id);
        return docRef.id;
    } catch (error) {
        console.error("CRITICAL ERROR: ", error);
        alert("GAGAL SIMPAN: " + error.message); // Biar muncul popup error di layarmu
        throw error;
    }
};
//     try {
//         console.log("Mencoba menyimpan data baru:", data); // Debug Log
//         const docRef = await addDoc(collection(db, COLLECTION_NAME), data);
//         console.log("Berhasil disimpan dengan ID: ", docRef.id); // Debug Log
//         return docRef.id;
//     } catch (error) {
//         console.error("Error adding document: ", error);
//         alert("Gagal simpan data: " + error.message); // Tampilkan Alert ke user
//         throw error; // Lempar error biar UI tahu
//     }
// };

// 3. UPDATE DATA
export const updateSaasData = async (id, data) => {
    try {
        console.log(`Mengupdate data ID: ${id}`, data); // Debug Log
        const docRef = doc(db, COLLECTION_NAME, id);
        await updateDoc(docRef, data);
        console.log("Update berhasil!");
    } catch (error) {
        console.error("Error updating document: ", error);
        alert("Gagal update data: " + error.message);
        throw error;
    }
};

// 4. HAPUS DATA
export const deleteSaasData = async (id) => {
    try {
        console.log(`Menghapus data ID: ${id}`); // Debug Log
        await deleteDoc(doc(db, COLLECTION_NAME, id));
        console.log("Hapus berhasil!");
    } catch (error) {
        console.error("Error deleting document: ", error);
        alert("Gagal hapus data: " + error.message);
        throw error;
    }
};