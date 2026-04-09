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
    const nume = document.getElementById("nume-produs").value.trim();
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
                <td>${produs.cantitate}</td>
            </tr>
        `;
    });
};

// 5. Apelăm funcția automat la încărcarea scriptului pentru a desena datele salvate anterior
afiseazaCumparaturi();