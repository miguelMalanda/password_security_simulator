let currentHash = "";
let currentSalt = "";
const ITERATIONS = 1000;


function updateButtonState() {
    const useDict = document.getElementById('chkDictionary').checked;
    const useBrute = document.getElementById('chkBruteForce').checked;
    const btn = document.getElementById('crackBtn');
    
    btn.disabled = (!useDict && !useBrute);
}

// Aux function to calculate SHA-256
async function sha256(message) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Updates hash each time you write
async function updateHash() {
    const input = document.getElementById('passwordInput').value;
    const outputElement = document.getElementById('hashOutput');
    const resultBox = document.getElementById('attackResult');
    const chkSalt = document.getElementById("chkSalt").checked;
    const chkIterative = document.getElementById("chkIterative").checked;
    const iterativeBadge = document.getElementById("iterativeBadge");
    const hashBox = document.getElementById("hashBox");
    
    hashBox.classList.toggle("secured", chkSalt || chkIterative);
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
        outputElement.innerText = 'Waiting for input...';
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

//Generates randomly a new hash each time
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
        salt.innerText="None";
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

// Brute force crack using recursive backtracking
async function bruteForceBacktracking(targetHash, charset, maxLength, iterations, timeoutMs = 20000) {
    let attempts = 0;
    let found = null;
    let timedOut = false;
    const startTime = performance.now();

    async function backtrack(currentStr, targetLength) {
        if (found !== null || timedOut) return;

        if (performance.now() - startTime >= timeoutMs) {
            timedOut = true;
            return;
        }

        if (currentStr.length === targetLength) {
            attempts++;
            const testHash = await computeHash(currentStr, iterations);
            if (testHash === targetHash) {
                found = currentStr;
            }
            return;
        }

        for (let i = 0; i < charset.length; i++) {
            await backtrack(currentStr + charset[i], targetLength);
            if (found !== null || timedOut) return;
        }
    }

    for (let len = 1; len <= maxLength; len++) {
        await backtrack("", len);
        if (found !== null || timedOut) break;
    }

    return { found, attempts, timedOut };
}

// Simulates crack to current hash
async function crackPassword() {
    const resultBox = document.getElementById('attackResult');
    const btn = document.getElementById('crackBtn');
    const input = document.getElementById('passwordInput').value;
    const useDict = document.getElementById('chkDictionary').checked;
    const useBrute = document.getElementById('chkBruteForce').checked;
    const useSalt = document.getElementById("chkSalt").checked;
    const chkIterative = document.getElementById("chkIterative").checked;

    if (!currentHash) {
        alert("Please enter a password above first.");
        return;
    }

    let iterations = 1;
    if(chkIterative){
        iterations = ITERATIONS;
    }else{
        iterations = 1;
    }

    btn.disabled = true;
    btn.innerText = "Cracking...";
    resultBox.style.display = 'none';

    const startTime = performance.now();
    let crackedWord = null;
    let methodUsed = "";
    let totalAttempts = 0;
    let timedOut = false;

    // Dictionary
    if (useDict) {
        for (let word of dictionary) {
            totalAttempts++;
            const testHash = await computeHash(word, iterations);
            if (testHash === currentHash) {
                crackedWord = word;
                methodUsed = "Internal dictionary";
                break;
            }
        }
    }

    // Backtracking
    if (crackedWord === null && useBrute) {
        const charset = "abcdefghijklmnopqrstuvwxyz0123456789";
        const bruteResult = await bruteForceBacktracking(currentHash, charset, 6, iterations, 20000);
        totalAttempts += bruteResult.attempts;
        timedOut = bruteResult.timedOut;

        if (bruteResult.found !== null) {
            crackedWord = bruteResult.found;
            methodUsed = "Brute force (Backtracking)";
        }
    }

    const endTime = performance.now();
    const timeTaken = (endTime - startTime).toFixed(2);

    btn.innerText = "Crack Password";
    updateButtonState();

    resultBox.style.display = 'block';
    let timedOutText = "";
    if(timedOut){
        timedOutText = "<strong>(Attack aborted due to 20s time limit)</strong><br>";
    }

    if (crackedWord !== null) {
    resultBox.className = 'result-box danger';
    resultBox.innerHTML = `
        <strong>PASSWORD CRACKED!</strong><br>
        Match found: <code>${crackedWord}</code><br>
        Method: <strong>${methodUsed}</strong><br>
        Attempts: <strong>${totalAttempts.toLocaleString('en-US')}</strong> in <strong>${timeTaken} ms</strong>.
        `;
    }  else if (useSalt && chkIterative) {
    resultBox.className = 'result-box success';
    resultBox.innerHTML = `
        <strong>Attack failed (Full protection: Salt + Iterative Hashing).</strong>
        Performed <strong>${totalAttempts.toLocaleString('en-US')}</strong> attempts in <strong>${timeTaken} ms</strong> with no success.<br>
        ${timedOutText}
        <em>Defense in depth: the Salt neutralizes precomputed dictionaries, and Iterative Hashing drastically slows down real-time attacks if the database is breached.</em>
        `;
    } else if (useSalt) {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>Attack failed (Protected by Salt only).</strong>
        Performed <strong>${totalAttempts.toLocaleString('en-US')}</strong> attempts in <strong>${timeTaken} ms</strong> with no success.<br>
        ${timedOutText}
        <em>Why did it hold up? The random Salt neutralized precomputed dictionaries. However, a Salt is not secret: without Iterative Hashing, an attacker who steals the database could test passwords in real time at full speed.</em>
        `;
    } else if (chkIterative) {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>Attack failed (Protected by Iterative Hashing only).</strong>
        Performed <strong>${totalAttempts.toLocaleString('en-US')}</strong> attempts in <strong>${timeTaken} ms</strong> with no success.<br>
        ${timedOutText}
        <em>Iterative Hashing slowed down the attack, but without a Salt, the password remains vulnerable to precomputed tables and reveals if two users share the same password.</em>
        `;
    } else if (input.length < 8) {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>Could not be cracked with the active methods, but it is still too weak.</strong>
        Performed <strong>${totalAttempts.toLocaleString('en-US')}</strong> attempts in <strong>${timeTaken} ms</strong>.
        ${timedOutText}
        <em>Warning: It has fewer than 8 characters and uses neither Salt nor Iterative Hashing.</em>
        `;
    } else {
    resultBox.className = 'result-box warning';
    resultBox.innerHTML = `
        <strong>Attack failed (Password resisted the dictionary).</strong>
        Performed <strong>${totalAttempts.toLocaleString('en-US')}</strong> attempts in <strong>${timeTaken} ms</strong> with no success.<br>
        ${timedOutText}
        <em>Note: Without Salt or Iterative Hashing, it remains vulnerable to massive offline GPU attacks and precomputed tables.</em>
        `;
    }
}