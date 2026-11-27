let currentHash = "";
let currentSalt = "";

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
    
    // Ocultamos el resultado del ataque anterior al cambiar la contraseña
    resultBox.style.display = 'none';

    if (!input) {
        currentHash = "";
        outputElement.innerText = 'Esperando entrada...';
        return;
    }
    if(chkSalt){
        currentHash = await sha256(input + currentSalt);
    }
    else{
        currentHash = await sha256(input);
    }
    outputElement.innerText = currentHash;
}

//Genera de forma aleatoria un nuevo salt
async function toggleSalt(){
    const salt = document.getElementById("saltOutput");
    const chkSalt = document.getElementById("chkSalt").checked;
    const hashBox = document.getElementById("hashBox");

    hashBox.classList.toggle("salted", chkSalt);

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

// Ataque de fuerza bruta usando Backtracking recursivo
async function bruteForceBacktracking(targetHash, charset, maxLength) {
    let attempts = 0;
    let found = null;

    async function backtrack(currentStr, targetLength) {
        if (found !== null) return; // Si ya la encontramos, cortamos la recursión

        // Caso base: alcanzamos la longitud deseada, probamos el hash
        if (currentStr.length === targetLength) {
            attempts++;
            const testHash = await sha256(currentStr);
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

    if (!currentHash) {
        alert("Primero escribe una contraseña arriba.");
        return;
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
            const testHash = await sha256(word);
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
        const bruteResult = await bruteForceBacktracking(currentHash, "0123456789", 4);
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
    } else if (input.length < 8) {
        resultBox.className = 'result-box warning';
        resultBox.innerHTML = `
            <strong>No se pudo romper con los métodos activos, pero sigue siendo demasiado débil.</strong><br>
            Se realizaron <strong>${totalAttempts}</strong> intentos en <strong>${timeTaken} ms</strong>.<br>
            <em>Aviso: Tiene menos de 8 caracteres.</em>
        `;
    } else if(useSalt){
        resultBox.className = 'result-box warning';
        resultBox.innerHTML = `
            <strong>Ataque fallido (Protegida por Salt).</strong><br>
        Se realizaron <strong>${totalAttempts}</strong> intentos en <strong>${timeTaken} ms</strong> sin éxito.<br>
        <em>¿Por qué ha resistido? El Salt aleatorio ha cambiado por completo el hash, inutilizando los diccionarios precomputados.
        Sin embargo, el Salt no es secreto: si un atacante roba la base de datos, podría leerlo y probar contraseñas en tiempo real a toda velocidad.</em>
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