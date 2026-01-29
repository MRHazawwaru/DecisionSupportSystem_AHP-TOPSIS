// ===========================================
// DSS ENGINE: AHP + TOPSIS (Enterprise Logic)
// Strategy: Global Calculation, Local Filtering
// ===========================================

// --- UTILS: MATEMATIKA ---
const sumSq = (arr) => arr.reduce((a, b) => a + Math.pow(b, 2), 0);
const sqrt = (num) => Math.sqrt(num);
const sum = (arr) => arr.reduce((a, b) => a + b, 0);

// MASTER INDEX RANDOM (RI) - Saaty (1980)
const RI_TABLE = {
    1: 0.00, 2: 0.00, 3: 0.58, 4: 0.90, 5: 1.12, 
    6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49
};

/**
 * ENGINE AHP: Menghitung Bobot & Konsistensi
 * Menggunakan metode Eigen Vector & Validasi SumProduct
 */
export const calculateAHP = (matrix, criteriaIds) => {
    const n = matrix.length;
    
    // 1. HITUNG TOTAL KOLOM
    const colSums = matrix[0].map((_, colIndex) => 
        sum(matrix.map(row => row[colIndex]))
    );

    // 2. MATRIKS NORMALISASI (Nilai sel dibagi total kolom)
    const normalizedMatrix = matrix.map(row => 
        row.map((val, colIndex) => val / colSums[colIndex])
    );

    // 3. HITUNG BOBOT PRIORITAS (EIGEN VECTOR)
    // Rata-rata dari setiap baris matriks normalisasi
    const weights = normalizedMatrix.map(row => sum(row) / n);
    
    // Mapping bobot ke ID Kriteria
    const weightMap = {};
    criteriaIds.forEach((id, idx) => {
        weightMap[id] = weights[idx];
    });

    // 4. UJI KONSISTENSI (Lambda Max, CI, CR)
    // Rumus Excel Lambda Max = SumProduct(TotalKolom * Bobot)
    const lambdaMax = colSums.reduce((acc, colSum, index) => {
        return acc + (colSum * weights[index]);
    }, 0);

    // Hitung CI & CR
    const ci = (lambdaMax - n) / (n - 1);
    // Fallback RI jika n > 10 pakai nilai 1.49
    const ri = RI_TABLE[n] || 1.49;
    const cr = ci / ri;

    // Status (Valid jika CR <= 0.1)
    const isConsistent = cr <= 0.1;

    return {
        weights: weightMap,
        cr,
        ci,
        lambdaMax,
        isConsistent,
        ri, // Kirim RI ke UI untuk transparansi
        n,  // Kirim N ke UI
        steps: {
            colSums,
            normalizedMatrix,
            eigenVector: weights
        }
    };
};


/**
 * ENGINE TOPSIS (UPGRADED: Global Calculation)
 * Menangani Multi-Tier Data & Hard Constraints
 */
export const calculateTOPSIS = (allAlternativesData, rawWeights, budgetLimit, currency = 'USD') => {
    
    // --- 1. PRE-PROCESSING BOBOT (AUTO-NORMALIZATION) ---
    // Menjawab pertanyaan dosen: "Gimana kalau slider digeser 100% semua?"
    // Sistem otomatis menormalkan input user menjadi proporsi 0-1.
    const totalWeightScore = Object.values(rawWeights).reduce((sum, val) => sum + val, 0);
    const safeTotal = totalWeightScore === 0 ? 1 : totalWeightScore;

    const criteriaWeights = {
        c2: rawWeights.c2 / safeTotal,
        c3: rawWeights.c3 / safeTotal,
        c4: rawWeights.c4 / safeTotal,
        c7: rawWeights.c7 / safeTotal
    };
    
    // --- 2. FLATTENING DATA (MULTI-TIER HANDLING) ---
    // Memecah SaaS yang punya banyak paket menjadi kandidat individu
    let globalCandidates = [];

    allAlternativesData.forEach(saas => {
        if (saas.pricing && Array.isArray(saas.pricing)) {
            saas.pricing.forEach(tier => {
                // Ambil skor, prioritas skor di tier, fallback ke induk
                const rawScores = tier.scores || saas.scores || {}; 

                // Pastikan nilai minimal 1 (cegah NaN/Zero division)
                const safeScores = {
                    c2: rawScores.c2 || 1,
                    c3: rawScores.c3 || 1,
                    c4: rawScores.c4 || 1,
                    c5: rawScores.c5 || 1, // Hard Constraint
                    c6: rawScores.c6 || 1, // Hard Constraint
                    c7: rawScores.c7 || 1
                };

                globalCandidates.push({
                    id: saas.id,           
                    uniqueId: `${saas.id}-${tier.name}`, 
                    name: saas.name,       
                    tierName: tier.name,   
                    price: tier.price,
                    // Simpan data untuk filter Hard Constraints
                    scoreC5: safeScores.c5, 
                    scoreC6: safeScores.c6,
                    scores: safeScores,   
                });
            });
        }
    });

    if (globalCandidates.length === 0) return { ranked: [], steps: null };

    // --- 3. GLOBAL CALCULATION (Hitung TOPSIS untuk SEMUA Data) ---
    // Divisor dihitung dari SELURUH populasi, bukan hanya yang lolos filter.
    // Ini menjaga konsistensi nilai vektor normalisasi.
    const criteriaKeys = ['c2', 'c3', 'c4', 'c7']; // Benefit Criteria

    // A. Pembagi (Divisor)
    const divisors = {};
    criteriaKeys.forEach(key => {
        const values = globalCandidates.map(c => c.scores[key]);
        divisors[key] = sqrt(sumSq(values));
    });

    // B. Normalisasi Matriks (R) & Terbobot (Y)
    const processedGlobal = globalCandidates.map(cand => {
        let r = {}; 
        let y = {}; 
        
        criteriaKeys.forEach(key => {
            const div = divisors[key] === 0 ? 1 : divisors[key];
            const val = cand.scores[key];
            
            // Normalisasi
            r[key] = val / div;
            
            // Terbobot (Pakai bobot yang sudah dinormalisasi di langkah 1)
            y[key] = r[key] * criteriaWeights[key];
        });
        return { ...cand, r, y };
    });

    // C. Solusi Ideal Positif (A+) & Negatif (A-)
    // Karena semua Benefit, A+ = Max, A- = Min
    let aPlus = {};
    let aMinus = {};
    criteriaKeys.forEach(key => {
        const colValues = processedGlobal.map(d => d.y[key]);
        aPlus[key] = Math.max(...colValues);
        aMinus[key] = Math.min(...colValues);
    });

    // D. Jarak Euclidean (D+, D-) & Skor Preferensi (V)
    let finalGlobal = processedGlobal.map(item => {
        let dPlusSq = 0;
        let dMinusSq = 0;
        
        criteriaKeys.forEach(key => {
            dPlusSq += Math.pow(item.y[key] - aPlus[key], 2);
            dMinusSq += Math.pow(item.y[key] - aMinus[key], 2);
        });
        
        const dPlus = sqrt(dPlusSq);
        const dMinus = sqrt(dMinusSq);
        const divider = dMinus + dPlus;
        
        // V = D- / (D- + D+)
        const v = divider === 0 ? 0 : dMinus / divider;

        return { ...item, dPlus, dMinus, v };
    });

    // --- 4. LOCAL FILTERING (Hard Constraints) ---
    // Filter dilakukan SETELAH perhitungan V selesai (Global Calc Strategy)
    
    let filteredResults = finalGlobal.filter(item => {
        // Hard Constraint 1: Budget (C1)
        const passBudget = item.price <= budgetLimit;

        // Hard Constraint 2: Fitur Kolaborasi Wajib (C5 >= 3)
        const passC5 = item.scoreC5 >= 3; 

        // Hard Constraint 3: Layanan Support Wajib (C6 >= 3)
        const passC6 = item.scoreC6 >= 3;

        return passBudget && passC5 && passC6;
    });

    // Sorting hasil akhir berdasarkan V tertinggi
    filteredResults.sort((a, b) => b.v - a.v);
    
    // Re-assign Ranking (1, 2, 3...) untuk tampilan UI
    filteredResults = filteredResults.map((item, index) => ({
        ...item,
        rank: index + 1
    }));

    // Output Steps (Mengirim data Global agar bisa dicocokkan dengan Excel)
    const steps = {
        matrixR: finalGlobal.map(d => ({name: d.name, tier: d.tierName, ...d.r})), 
        matrixY: finalGlobal.map(d => ({name: d.name, tier: d.tierName, ...d.y})),
        ideal: { aPlus, aMinus },
        distance: finalGlobal.map(d => ({name: d.name, tier: d.tierName, dPlus: d.dPlus, dMinus: d.dMinus, v: d.v}))
    };

    return { ranked: filteredResults, steps };
};