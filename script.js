let currentHash = "";
let currentSalt = "";
const ITERATIONS = 1000;


function updateButtonState() {
    const useDict = document.getElementById('chkDictionary').checked;
    const useBrute = document.getElementById('chkBruteForce').checked;
    const btn = document.getElementById('crackBtn');
    
    btn.disabled = (!useDict && !useBrute);
}

// Función auxiliar reutilizable para calcular SHA-256
async function sha256(message) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Actualiza el hash en pantalla cada vez que escribes
async function updateHash() {
    const input = document.getElementById('passwordInput').value;
    const outputElement = document.getElementById('hashOutput');
    const resultBox = document.getElementById('attackResult');
    const chkSalt = document.getElementById("chkSalt").checked;
    const chkIterative = document.getElementById("chkIterative").checked;
    const iterativeBadge = document.getElementById("iterativeBadge");
    const hashBox = document.getElementById("hashBox");
    
    hashBox.classList.toggle("secured", chkSalt || chkIterative);
    // Ocultamos el resultado del ataque anterior al cambiar la contraseña
    resultBox.style.display = 'none';
    iterativeBadge.style.display=chkIterative ? "inline-block" : "none";

    let iterations = 1;
    if(chkIterative){
        iterations = ITERATIONS;
    }else{
        iterations = 1;
    }

    if (!input) {
        currentHash = "";
        outputElement.innerText = 'Esperando entrada...';
        return;
    }
    if(chkSalt){
        currentHash = await computeHash(input + currentSalt, iterations);
    }
    else{
        currentHash = await computeHash(input, iterations);
    }
    outputElement.innerText = currentHash;
}

//Genera de forma aleatoria un nuevo salt
async function toggleSalt(){
    const salt = document.getElementById("saltOutput");
    const chkSalt = document.getElementById("chkSalt").checked;
    const saltBadge = document.getElementById("saltBadge");

    saltBadge.style.display=chkSalt ? "inline-block" : "none";

    if(chkSalt){
        const array = new Uint8Array(16);
        const arrayRandom = crypto.getRandomValues(array);
        const arraySalted = Array.from(new Uint8Array(arrayRandom));
        currentSalt = arraySalted.map(b => b.toString(16).padStart(2, '0')).join('');
        salt.innerText = currentSalt;
    }
    else{
        currentSalt ="";
        salt.innerText="Ninguno";
    }
    updateHash();
}

async function computeHash(message, iterations){
    let hash = message;
    for (let i = 0; i < iterations; i++){
        hash = await sha256(hash);
    }
    return hash;
}

// Ataque de fuerza bruta usando Backtracking recursivo
async function bruteForceBacktracking(targetHash, charset, maxLength, iterations, timeoutMs = 15000) {
    let attempts = 0;
    let found = null;
    let timedOut = false;
    const startTime = performance.now();

    async function backtrack(currentStr, targetLength) {
        if (found !== null || timedOut) return;

        // Comprobamos si hemos superado el límite de tiempo
        if (performance.now() - startTime >= timeoutMs) {
            timedOut = true;
            return;
        }

        // Caso base: alcanzamos la longitud deseada, probamos el hash
        if (currentStr.length === targetLength) {
            attempts++;
            const testHash = await computeHash(currentStr, iterations);
            if (testHash === targetHash) {
                found = currentStr;
            }
            return;
        }

        // Paso recursivo: añadimos cada carácter posible y bajamos un nivel
        for (let i = 0; i < charset.length; i++) {
            await backtrack(currentStr + charset[i], targetLength);
            if (found !== null || timedOut) return;
        }
    }

    // Probamos longitud 1, luego 2, hasta maxLength
    for (let len = 1; len <= maxLength; len++) {
        await backtrack("", len);
        if (found !== null || timedOut) break;
    }

    return { found, attempts, timedOut };
}

// Simula el ataque de diccionario sobre el hash actual
async function crackPassword() {
    const resultBox = document.getElementById('attackResult');
    const btn = document.getElementById('crackBtn');
    const input = document.getElementById('passwordInput').value;
    const useDict = document.getElementById('chkDictionary').checked;
    const useBrute = document.getElementById('chkBruteForce').checked;
    const useSalt = document.getElementById("chkSalt").checked;
    const chkIterative = document.getElementById("chkIterative").checked;

    if (!currentHash) {
        alert("Primero escribe una contraseña arriba.");
        return;
    }

    let iterations = 1;
    if(chkIterative){
        iterations = ITERATIONS;
    }else{
        iterations = 1;
    }

    // Bloqueamos el botón mientras ataca para evitar doble clic
    btn.disabled = true;
    btn.innerText = "Atacando...";
    resultBox.style.display = 'none';

    const startTime = performance.now();
    let crackedWord = null;
    let methodUsed = "";
    let totalAttempts = 0;
    let timedOut = false;

    // 1. Comprobación por Diccionario
    if (useDict) {
        for (let word of dictionary) {
            totalAttempts++;
            const testHash = await computeHash(word, iterations);
            if (testHash === currentHash) {
                crackedWord = word;
                methodUsed = "Diccionario interno";
                break;
            }
        }
    }

    // 2. Comprobación por Fuerza Bruta (solo si no se encontró antes)
    if (crackedWord === null && useBrute) {
        const charset = "abcdefghijklmnopqrstuvwxyz0123456789";
        const bruteResult = await bruteForceBacktracking(currentHash, charset, 6, iterations, 20000);
        totalAttempts += bruteResult.attempts;
        timedOut = bruteResult.timedOut;

        if (bruteResult.found !== null) {
            crackedWord = bruteResult.found;
            methodUsed = "Fuerza bruta (Backtracking)";
        }
    }

    const endTime = performance.now();
    const timeTaken = (endTime - startTime).toFixed(2);

    // Restauramos el botón
    btn.innerText = "Intentar romper contraseña";
    updateButtonState();

    resultBox.style.display = 'block';
    let timedOutText = "";
    if(timedOut){
        timedOutText = "<strong>(Ataque abortado por límite de 15 s)</strong><br>";
    }

    if (crackedWord !== null) {
    resultBox.className = 'result-box danger';
    resultBox.innerHTML = `
        <strong>¡CONTRASEÑA ROTA!</strong><br>
        Coincidencia encontrada: <code>${crackedWord}</code><br>
        Método: <strong>${methodUsed}</strong><br>
        Intentos: <strong>${totalAttempts.toLocaleString()}</strong> en <strong>${timeTaken} ms</strong>.
        `;
    }  else if (useSalt && chkIterative) {
    resultBox.className = 'result-box success';
    resultBox.innerHTML = `
        <strong>Ataque fallido (Protección completa: Salt + Hashing Iterativo).</strong><br>
        Se realizaron <strong>${totalAttempts.toLocaleString()}</strong> intentos en <strong>${timeTaken} ms</strong> sin éxito.<br>
        ${timedOutText}
        <em>Defensa en profundidad: el Salt inutiliza los diccionarios precomputados y el Hashing Iterativo ralentiza enormemente cualquier ataque en tiempo real si roban la base de datos.</em>
        `;
    } else if (useSalt) {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>Ataque fallido (Protegida solo por Salt).</strong><br>
        Se realizaron <strong>${totalAttempts.toLocaleString()}</strong> intentos en <strong>${timeTaken} ms</strong> sin éxito.<br>
        ${timedOutText}
        <em>¿Por qué ha resistido? El Salt aleatorio ha inutilizado los diccionarios precomputados. Sin embargo, el Salt no es secreto: sin Hashing Iterativo, un atacante que robe la base de datos podría probar contraseñas en tiempo real a toda velocidad.</em>
        `;
    } else if (chkIterative) {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>Ataque fallido (Protegida solo por Hashing Iterativo).</strong><br>
        Se realizaron <strong>${totalAttempts.toLocaleString()}</strong> intentos en <strong>${timeTaken} ms</strong> sin éxito.<br>
        ${timedOutText}
        <em>El Hashing Iterativo ha ralentizado el ataque, pero al no usar Salt, la contraseña sigue siendo vulnerable a tablas precomputadas y deja visible si dos usuarios comparten la misma clave.</em>
        `;
    } else if (input.length < 8) {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>No se pudo romper con los métodos activos, pero sigue siendo demasiado débil.</strong><br>
        Se realizaron <strong>${totalAttempts.toLocaleString()}</strong> intentos en <strong>${timeTaken} ms</strong>.<br>
        ${timedOutText}
        <em>Aviso: Tiene menos de 8 caracteres y no cuenta con Salt ni Hashing Iterativo.</em>
        `;
    } else {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>Ataque fallido (Contraseña resistente al diccionario).</strong><br>
        Se realizaron <strong>${totalAttempts.toLocaleString()}</strong> intentos en <strong>${timeTaken} ms</strong> sin éxito.<br>
        ${timedOutText}
        <em>Nota: Sin Salt ni Hashing Iterativo, sigue siendo vulnerable a ataques offline masivos con GPUs y tablas precomputadas.</em>
        `;
    }
}