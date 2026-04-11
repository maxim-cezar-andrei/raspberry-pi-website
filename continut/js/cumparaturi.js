// 1. Definim Clasa Produs
class Produs {
    constructor(id, nume, cantitate) {
        this.id = id;
        this.nume = nume;
        // Convertim direct cantitatea în număr pentru a putea face adunări mai târziu
        this.cantitate = Number(cantitate); 
    }
}

// Inițializăm variabila pentru Web Worker
let myWorker;

// Verificăm dacă browserul suportă Web Workers și îl inițializăm
if (typeof(Worker) !== "undefined") {
    myWorker = new Worker("js/worker.js");
    
    myWorker.onmessage = function(eveniment) {
        if(eveniment.data.status === "succes") {
            const produsAprobat = eveniment.data.produs;
            
            salveazaInStorage(produsAprobat)
                .then((mesaj) => {
                    console.log(mesaj); 
                    
                    document.getElementById("nume-produs").value = "";
                    document.getElementById("cantitate-produs").value = "";
                    
                    afiseazaCumparaturi();
                })
                .catch((eroare) => {
                    console.error(eroare);
                });
        }
    };
} else {
    console.log("Ne pare rău, browserul tău nu suportă Web Workers.");
}

// 2. Promisiunea pentru salvare - AICI AM ADĂUGAT LOGICA DE ADUNARE
const salveazaInStorage = (produs) => {
    return new Promise((resolve, reject) => {
        try {
            let lista = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
            
            // Căutăm dacă produsul există deja în listă (ignorăm literele mari/mici pentru siguranță)
            let produsExistent = lista.find(p => p.nume.toLowerCase() === produs.nume.toLowerCase());

            if (produsExistent) {
                // Dacă produsul a fost găsit, adunăm cantitatea nouă la cea veche
                produsExistent.cantitate += produs.cantitate;
            } else {
                // Dacă e un produs complet nou, calculăm un ID și îl adăugăm în listă
                produs.id = lista.length > 0 ? Math.max(...lista.map(p => p.id)) + 1 : 1;
                lista.push(produs);
            }

            localStorage.setItem('listaCumparaturi', JSON.stringify(lista));
            resolve("✅ Produs salvat/actualizat în localStorage!");
        } catch (eroare) {
            reject("❌ Eroare la salvare: " + eroare);
        }
    });
};

// 3. Funcția apelată la apăsarea butonului "Adaugă"
function adaugaProdus() {
    // Folosim .trim() ca să ștergem spațiile goale introduse din greșeală
    const nume = document.getElementById("nume-produs").value.trim().toUpperCase();
    const cantitateInput = document.getElementById("cantitate-produs").value.trim();

    if (nume === "" || cantitateInput === "") {
        alert("Te rog să completezi ambele câmpuri!");
        return;
    }

    // Extra protecție: Verificăm dacă utilizatorul a introdus chiar un număr la cantitate
    if (isNaN(cantitateInput) || Number(cantitateInput) <= 0) {
        alert("Te rog să introduci un număr valid (mai mare ca 0) la cantitate!");
        return;
    }

    // Setăm ID-ul 0 provizoriu, deoarece funcția salveazaInStorage îl va calcula corect
    const produsNou = new Produs(0, nume, cantitateInput);

    if(myWorker) {
        myWorker.postMessage(produsNou);
    } else {
        salveazaInStorage(produsNou).then(afiseazaCumparaturi);
    }
}

// Funcție nouă pentru ștergerea unui produs
function stergeProdus(index) {
    // 1. Preluăm lista curentă din memorie
    let lista = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
    
    // 2. Tăiem (ștergem) 1 singur element de la poziția indicată de 'index'
    lista.splice(index, 1);
    
    // 3. Salvăm lista actualizată înapoi în browser
    localStorage.setItem('listaCumparaturi', JSON.stringify(lista));
    
    // 4. Desenăm din nou tabelul ca să dispară rândul de pe ecran
    afiseazaCumparaturi();
}

// Funcție pentru a crește sau scădea cantitatea din butoanele din tabel
function modificaCantitate(index, valoare) {
    let lista = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
    
    // Adunăm valoarea (-1 sau 1) la cantitatea curentă
    lista[index].cantitate += valoare;
    
    // Protecție: Dacă utilizatorul scade sub 1, avem două opțiuni.
    // Aici am ales să nu-l lăsăm să scadă sub 1 (pentru ștergere completă are butonul roșu).
    if (lista[index].cantitate < 1) {
        //lista[index].cantitate = 1; 
        stergeProdus(index); return;
        // (Opțional, dacă voiai să se șteargă când ajunge la 0, scriai aici: stergeProdus(index); return; )
    }
    
    // Salvăm lista actualizată și redesenăm tabelul
    localStorage.setItem('listaCumparaturi', JSON.stringify(lista));
    afiseazaCumparaturi();
}

// 4. Funcția pentru desenarea tabelului
const afiseazaCumparaturi = () => {
    const tabel = document.getElementById("corp-tabel-cumparaturi");
    if (!tabel) return;

    let lista = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
    tabel.innerHTML = "";

    // Folosim 'index + 1' pentru a afișa o numerotare ordonată (1, 2, 3...)
    lista.forEach((produs, index) => {
        tabel.innerHTML += `
            <tr>
                <td>${index + 1}.</td>
                <td>${produs.nume}</td>
                <td class="celula-cantitate">
                    <button type="button" class="buton-cantitate" onclick="modificaCantitate(${index}, -1)">-</button>
                    <span class="text-cantitate">${produs.cantitate}</span>
                    <button type="button" class="buton-cantitate" onclick="modificaCantitate(${index}, 1)">+</button>
                </td>
                <td>
                    <button type="button" class="buton-sterge" onclick="stergeProdus(${index})">✖</button>
                </td>
            </tr>
        `;
    });
};

// 5. Apelăm funcția automat la încărcarea scriptului pentru a desena datele salvate anterior
afiseazaCumparaturi();