import { collection, writeBatch, doc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

// DATA MENTAH 29 ALTERNATIF (Sesuai DATA.csv & Master.csv)
// Harga (price) disesuaikan dengan Skor C1:
// C1=1 (>3jt/$200+), C1=2 ($100-$200), C1=3 ($35-$100), C1=4 ($15-$35), C1=5 (<$15)
export const EXCEL_DATA = [
];

// FUNGSI UNTUK MERESET DATABASE KE KONDISI AWAL (EXCEL MATCH)
export const seedDatabase = async () => {
  if (!window.confirm("PERINGATAN: Ini akan menghapus semua data SaaS yang ada. Lanjutkan?")) return;

  try {
    const batch = writeBatch(db);
    const collectionRef = collection(db, 'saas_alternatives');

    // 1. Hapus data lama (biar bersih)
    const snapshot = await getDocs(collectionRef);
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });

    // 2. Masukkan 29 Data Excel
    EXCEL_DATA.forEach((item) => {
      const docRef = doc(collectionRef); // Auto ID
      batch.set(docRef, {
        name: item.name,
        description: `Alternatif ${item.code} (Sesuai Excel)`,
        // Kita format pricing agar sesuai struktur Multi-Tier yang sudah kita buat
        pricing: [{ name: 'Standard License', price: item.price }], 
        scores: item.scores
      });
    });

    await batch.commit();
    alert("Berhasil!");
    window.location.reload(); // Refresh halaman
  } catch (error) {
    console.error("Gagal seeding:", error);
    alert("Gagal reset database: " + error.message);
  }
};