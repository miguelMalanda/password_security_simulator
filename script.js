let currentHash = "";
let currentSalt = "";
const ITERATIONS = 1000;

// Pequeño diccionario de contraseñas comunes para la demo
const dictionary = [
    "123456", "password", "12345678", "qwerty", "admin", "12345",
    "passw0rd123", "password12345678", "letmein", "welcome", "oviedo", 
    "split", "erasmus", "seguridad", "root", "toor", "abc123", "monkey"
];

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
    const hashBox = document.getElementById("hashBox");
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
async function bruteForceBacktracking(targetHash, charset, maxLength, iterations) {
    let attempts = 0;
    let found = null;

    async function backtrack(currentStr, targetLength) {
        if (found !== null) return; // Si ya la encontramos, cortamos la recursión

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
            if (found !== null) return;
        }
    }

    // Probamos primero longitud 1, luego 2, hasta maxLength
    for (let len = 1; len <= maxLength; len++) {
        await backtrack("", len);
        if (found !== null) break;
    }

    return { found, attempts };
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
        // Limitado a dígitos (0-9) de hasta 4 cifras (máx 11.110 combinaciones) para no colgar el navegador
        const bruteResult = await bruteForceBacktracking(currentHash, "0123456789", 4, iterations);
        totalAttempts += bruteResult.attempts;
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

    if (crackedWord !== null) {
        resultBox.className = 'result-box danger';
        resultBox.innerHTML = `
            <strong>¡CONTRASEÑA ROTA!</strong><br>
            Coincidencia encontrada: <code>${crackedWord}</code><br>
            Método: <strong>${methodUsed}</strong><br>
            Intentos: <strong>${totalAttempts}</strong> en <strong>${timeTaken} ms</strong>.
        `;
    } else if(useSalt){
        resultBox.className = 'result-box warning';
        resultBox.innerHTML = `
            <strong>Ataque fallido (Protegida por Salt).</strong><br>
        Se realizaron <strong>${totalAttempts}</strong> intentos en <strong>${timeTaken} ms</strong> sin éxito.<br>
        <em>¿Por qué ha resistido? El Salt aleatorio ha cambiado por completo el hash, inutilizando los diccionarios precomputados.
        Sin embargo, el Salt no es secreto: si un atacante roba la base de datos, podría leerlo y probar contraseñas en tiempo real a toda velocidad.</em>
        `;
    } else if (input.length < 8) {
        resultBox.className = 'result-box warning';
        resultBox.innerHTML = `
            <strong>No se pudo romper con los métodos activos, pero sigue siendo demasiado débil.</strong><br>
            Se realizaron <strong>${totalAttempts}</strong> intentos en <strong>${timeTaken} ms</strong>.<br>
            <em>Aviso: Tiene menos de 8 caracteres.</em>
        `;
    } else{ 
        resultBox.className = 'result-box warning';
        resultBox.innerHTML = `
            <strong>Ataque fallido (Contraseña resistente).</strong><br>
            Se realizaron <strong>${totalAttempts}</strong> intentos en <strong>${timeTaken} ms</strong> sin éxito.<br>
            <em>Nota: Sin Salt ni hashing iterativo, sigue siendo vulnerable a ataques offline masivos con GPUs.</em>
        `;
    } 
}